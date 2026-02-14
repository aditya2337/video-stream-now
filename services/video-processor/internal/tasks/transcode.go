package tasks

import (
	"context"
	"encoding/json"
	"fmt"
	"log"
	"os"
	"os/exec"
	"path/filepath"
	"strconv"
	"strings"

	"github.com/hibiken/asynq"
	"github.com/video-streaming/video-processor/internal/db"
	"github.com/video-streaming/video-processor/internal/search"
	"github.com/video-streaming/video-processor/internal/storage"
)

// TypeVideoTranscode is the asynq task type for video transcoding.
// Must match the task type used in the Next.js enqueue helper.
const TypeVideoTranscode = "video:transcode"

// TranscodePayload matches the JSON payload sent from the Next.js server action.
type TranscodePayload struct {
	VideoID string `json:"videoId"`
	RawKey  string `json:"rawKey"`
}

// Quality defines a transcoding target quality level.
type Quality struct {
	Name         string // e.g. "360p", "720p", "1080p"
	Width        int
	Height       int
	VideoBitrate string // e.g. "800k"
	AudioBitrate string // e.g. "96k"
	MaxRate      string
	BufSize      string
}

var qualities = []Quality{
	{
		Name:         "360p",
		Width:        640,
		Height:       360,
		VideoBitrate: "800k",
		AudioBitrate: "96k",
		MaxRate:      "856k",
		BufSize:      "1200k",
	},
	{
		Name:         "720p",
		Width:        1280,
		Height:       720,
		VideoBitrate: "2500k",
		AudioBitrate: "128k",
		MaxRate:      "2996k",
		BufSize:      "4200k",
	},
	{
		Name:         "1080p",
		Width:        1920,
		Height:       1080,
		VideoBitrate: "5000k",
		AudioBitrate: "192k",
		MaxRate:      "5350k",
		BufSize:      "7500k",
	},
}

// TranscodeHandler processes video transcoding tasks.
type TranscodeHandler struct {
	db      *db.DB
	storage *storage.Client
	search  *search.Client
}

// NewTranscodeHandler creates a new handler with the required dependencies.
func NewTranscodeHandler(db *db.DB, s3 *storage.Client, search *search.Client) *TranscodeHandler {
	return &TranscodeHandler{db: db, storage: s3, search: search}
}

// HandleTranscode is the asynq handler for video:transcode tasks.
func (h *TranscodeHandler) HandleTranscode(ctx context.Context, t *asynq.Task) error {
	var payload TranscodePayload
	if err := json.Unmarshal(t.Payload(), &payload); err != nil {
		return fmt.Errorf("unmarshal payload: %w", err)
	}

	log.Printf("Starting transcode for video %s (raw: %s)", payload.VideoID, payload.RawKey)

	// Create temp working directory
	tmpDir, err := os.MkdirTemp("", "transcode-"+payload.VideoID+"-")
	if err != nil {
		return fmt.Errorf("create temp dir: %w", err)
	}
	defer os.RemoveAll(tmpDir)

	rawPath := filepath.Join(tmpDir, "original"+filepath.Ext(payload.RawKey))
	outputDir := filepath.Join(tmpDir, "output")
	if err := os.MkdirAll(outputDir, 0o755); err != nil {
		return fmt.Errorf("create output dir: %w", err)
	}

	// Step 1: Download raw file from S3
	log.Printf("[%s] Downloading raw file...", payload.VideoID)
	if err := h.storage.Download(ctx, payload.RawKey, rawPath); err != nil {
		h.markFailed(ctx, payload.VideoID)
		return fmt.Errorf("download raw: %w", err)
	}

	// Step 2: Probe video metadata
	log.Printf("[%s] Probing video metadata...", payload.VideoID)
	duration, sourceWidth, sourceHeight, err := probeVideo(rawPath)
	if err != nil {
		h.markFailed(ctx, payload.VideoID)
		return fmt.Errorf("probe video: %w", err)
	}
	log.Printf("[%s] Video: %dx%d, duration: %ds", payload.VideoID, sourceWidth, sourceHeight, duration)

	// Step 3: Determine which quality levels to produce
	// Only produce qualities at or below the source resolution
	targetQualities := filterQualities(qualities, sourceWidth, sourceHeight)
	if len(targetQualities) == 0 {
		// Source is very low res — still produce at least one variant at native size
		targetQualities = []Quality{qualities[0]} // 360p
	}

	// Step 4: Transcode to HLS for each quality level
	for _, q := range targetQualities {
		log.Printf("[%s] Transcoding to %s...", payload.VideoID, q.Name)
		if err := transcodeToHLS(rawPath, outputDir, q); err != nil {
			h.markFailed(ctx, payload.VideoID)
			return fmt.Errorf("transcode %s: %w", q.Name, err)
		}
	}

	// Step 5: Generate master playlist
	log.Printf("[%s] Generating master playlist...", payload.VideoID)
	if err := generateMasterPlaylist(outputDir, targetQualities); err != nil {
		h.markFailed(ctx, payload.VideoID)
		return fmt.Errorf("master playlist: %w", err)
	}

	// Step 6: Extract thumbnail
	log.Printf("[%s] Extracting thumbnail...", payload.VideoID)
	thumbnailPath := filepath.Join(outputDir, "thumbnail.jpg")
	if err := extractThumbnail(rawPath, thumbnailPath, duration); err != nil {
		h.markFailed(ctx, payload.VideoID)
		return fmt.Errorf("thumbnail: %w", err)
	}

	// Step 7: Upload all processed files to S3
	log.Printf("[%s] Uploading processed files to S3...", payload.VideoID)
	s3Prefix := fmt.Sprintf("processed/%s/", payload.VideoID)
	if err := h.storage.UploadDir(ctx, s3Prefix, outputDir); err != nil {
		h.markFailed(ctx, payload.VideoID)
		return fmt.Errorf("upload processed: %w", err)
	}

	// Step 8: Update database — mark as ready
	hlsKey := s3Prefix + "master.m3u8"
	thumbnailKey := s3Prefix + "thumbnail.jpg"
	log.Printf("[%s] Updating database status to ready...", payload.VideoID)
	if err := h.db.UpdateVideoReady(ctx, payload.VideoID, hlsKey, thumbnailKey, duration); err != nil {
		return fmt.Errorf("update db: %w", err)
	}

	// Step 9: Index video in Meilisearch for search discovery
	if h.search != nil {
		log.Printf("[%s] Indexing in Meilisearch...", payload.VideoID)
		videoData, err := h.db.GetVideoForSearch(ctx, payload.VideoID)
		if err != nil {
			log.Printf("[%s] WARNING: failed to fetch video for search indexing: %v", payload.VideoID, err)
		} else {
			doc := search.VideoDocument{
				ID:           payload.VideoID,
				Title:        videoData.Title,
				Description:  videoData.Description,
				UserID:       videoData.UserID,
				UserName:     videoData.UserName,
				Duration:     duration,
				ViewCount:    videoData.ViewCount,
				LikeCount:    videoData.LikeCount,
				ThumbnailKey: thumbnailKey,
				Categories:   videoData.Categories,
				CreatedAt:    videoData.CreatedAt,
			}
			if err := h.search.IndexVideo(doc); err != nil {
				log.Printf("[%s] WARNING: failed to index in Meilisearch: %v", payload.VideoID, err)
			}
		}
	}

	log.Printf("[%s] Transcoding complete!", payload.VideoID)
	return nil
}

// markFailed is a helper to update the video status to "failed".
func (h *TranscodeHandler) markFailed(ctx context.Context, videoID string) {
	if err := h.db.UpdateVideoFailed(ctx, videoID); err != nil {
		log.Printf("[%s] Failed to update status to failed: %v", videoID, err)
	}
}

// probeVideo uses ffprobe to get duration and resolution.
func probeVideo(filePath string) (duration, width, height int, err error) {
	// Get duration
	durationOut, err := exec.Command("ffprobe",
		"-v", "error",
		"-show_entries", "format=duration",
		"-of", "default=noprint_wrappers=1:nokey=1",
		filePath,
	).Output()
	if err != nil {
		return 0, 0, 0, fmt.Errorf("ffprobe duration: %w", err)
	}

	durationFloat, err := strconv.ParseFloat(strings.TrimSpace(string(durationOut)), 64)
	if err != nil {
		return 0, 0, 0, fmt.Errorf("parse duration: %w", err)
	}
	duration = int(durationFloat)

	// Get resolution
	resOut, err := exec.Command("ffprobe",
		"-v", "error",
		"-select_streams", "v:0",
		"-show_entries", "stream=width,height",
		"-of", "csv=p=0:s=x",
		filePath,
	).Output()
	if err != nil {
		return 0, 0, 0, fmt.Errorf("ffprobe resolution: %w", err)
	}

	parts := strings.Split(strings.TrimSpace(string(resOut)), "x")
	if len(parts) != 2 {
		return 0, 0, 0, fmt.Errorf("unexpected resolution format: %s", resOut)
	}

	width, err = strconv.Atoi(parts[0])
	if err != nil {
		return 0, 0, 0, fmt.Errorf("parse width: %w", err)
	}

	height, err = strconv.Atoi(parts[1])
	if err != nil {
		return 0, 0, 0, fmt.Errorf("parse height: %w", err)
	}

	return duration, width, height, nil
}

// filterQualities returns only the quality levels that make sense
// for the given source resolution.
func filterQualities(all []Quality, sourceWidth, sourceHeight int) []Quality {
	var result []Quality
	for _, q := range all {
		if q.Height <= sourceHeight || q.Width <= sourceWidth {
			result = append(result, q)
		}
	}
	return result
}

// transcodeToHLS transcodes the input video to HLS at the given quality.
func transcodeToHLS(inputPath, outputDir string, q Quality) error {
	qualityDir := filepath.Join(outputDir, q.Name)
	if err := os.MkdirAll(qualityDir, 0o755); err != nil {
		return err
	}

	playlistPath := filepath.Join(qualityDir, "playlist.m3u8")
	segmentPattern := filepath.Join(qualityDir, "segment_%03d.ts")

	args := []string{
		"-i", inputPath,
		"-vf", fmt.Sprintf("scale=%d:%d:force_original_aspect_ratio=decrease,pad=%d:%d:(ow-iw)/2:(oh-ih)/2", q.Width, q.Height, q.Width, q.Height),
		"-c:v", "libx264",
		"-profile:v", "high",
		"-pix_fmt", "yuv420p",
		"-preset", "medium",
		"-b:v", q.VideoBitrate,
		"-maxrate", q.MaxRate,
		"-bufsize", q.BufSize,
		"-c:a", "aac",
		"-b:a", q.AudioBitrate,
		"-ac", "2",
		"-ar", "44100",
		"-f", "hls",
		"-hls_time", "6", // 6-second segments
		"-hls_list_size", "0", // Keep all segments in the playlist
		"-hls_segment_filename", segmentPattern,
		"-hls_playlist_type", "vod",
		playlistPath,
	}

	cmd := exec.Command("ffmpeg", args...)
	cmd.Stdout = os.Stdout
	cmd.Stderr = os.Stderr

	return cmd.Run()
}

// generateMasterPlaylist creates the master.m3u8 that references all quality levels.
func generateMasterPlaylist(outputDir string, activeQualities []Quality) error {
	var lines []string
	lines = append(lines, "#EXTM3U")

	for _, q := range activeQualities {
		bandwidth := parseBitrate(q.VideoBitrate) + parseBitrate(q.AudioBitrate)
		lines = append(lines,
			fmt.Sprintf("#EXT-X-STREAM-INF:BANDWIDTH=%d,RESOLUTION=%dx%d,NAME=\"%s\"",
				bandwidth, q.Width, q.Height, q.Name),
			q.Name+"/playlist.m3u8",
		)
	}
	lines = append(lines, "")

	content := strings.Join(lines, "\n")
	return os.WriteFile(filepath.Join(outputDir, "master.m3u8"), []byte(content), 0o644)
}

// extractThumbnail extracts a JPEG thumbnail at ~25% of the video duration.
func extractThumbnail(inputPath, outputPath string, duration int) error {
	timestamp := duration / 4
	if timestamp < 1 {
		timestamp = 1
	}

	args := []string{
		"-i", inputPath,
		"-ss", strconv.Itoa(timestamp),
		"-vframes", "1",
		"-vf", "scale=1280:720:force_original_aspect_ratio=decrease,pad=1280:720:(ow-iw)/2:(oh-ih)/2",
		"-q:v", "2", // High-quality JPEG
		outputPath,
	}

	cmd := exec.Command("ffmpeg", args...)
	cmd.Stdout = os.Stdout
	cmd.Stderr = os.Stderr

	return cmd.Run()
}

// parseBitrate converts a bitrate string like "800k" to bits per second.
func parseBitrate(s string) int {
	s = strings.TrimSpace(s)
	if strings.HasSuffix(s, "k") {
		val, _ := strconv.Atoi(strings.TrimSuffix(s, "k"))
		return val * 1000
	}
	if strings.HasSuffix(s, "M") {
		val, _ := strconv.Atoi(strings.TrimSuffix(s, "M"))
		return val * 1000000
	}
	val, _ := strconv.Atoi(s)
	return val
}
