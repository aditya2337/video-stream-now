"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Hls from "hls.js";
import type { Level } from "hls.js";
import { AspectRatio, Stack, Text, Cluster, Dropdown } from "@video/monochrome";
import { recordView } from "@/lib/actions/view";

type VideoPlayerProps = {
  hlsUrl: string;
  videoId: string;
  thumbnailUrl?: string | null;
};

type QualityLevel = {
  index: number;
  height: number;
  label: string;
};

export default function VideoPlayer({
  hlsUrl,
  videoId,
  thumbnailUrl,
}: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const hlsRef = useRef<Hls | null>(null);
  const viewRecordedRef = useRef(false);
  const [levels, setLevels] = useState<QualityLevel[]>([]);
  const [currentLevel, setCurrentLevel] = useState(-1); // -1 = Auto
  const [autoResolvedLevel, setAutoResolvedLevel] = useState(-1);
  const [error, setError] = useState<string | null>(null);

  // Check HLS support outside the effect to avoid calling setState in effect body
  const hlsUnsupported =
    typeof window !== "undefined" &&
    !Hls.isSupported() &&
    typeof document !== "undefined" &&
    !document.createElement("video").canPlayType("application/vnd.apple.mpegurl");

  // Record view once per session when playback starts
  const handlePlay = useCallback(() => {
    if (!viewRecordedRef.current) {
      viewRecordedRef.current = true;
      recordView(videoId).catch(() => {
        // Non-critical — silently fail
      });
    }
  }, [videoId]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    // Native HLS support (Safari) — no hls.js needed
    if (video.canPlayType("application/vnd.apple.mpegurl")) {
      video.src = hlsUrl;

      const handleError = () => {
        const mediaError = video.error;
        console.error("[VideoPlayer] Native HLS error:", mediaError?.code, mediaError?.message);
        setError("Failed to load video. Please try refreshing.");
      };
      video.addEventListener("error", handleError);

      return () => {
        video.removeEventListener("error", handleError);
      };
    }

    // Use hls.js for browsers without native HLS support
    if (!Hls.isSupported()) {
      return;
    }

    const hls = new Hls({
      startLevel: -1, // Auto
      capLevelToPlayerSize: true,
      maxBufferLength: 30,
      maxMaxBufferLength: 60,
    });

    hlsRef.current = hls;

    hls.loadSource(hlsUrl);
    hls.attachMedia(video);

    hls.on(Hls.Events.MANIFEST_PARSED, (_event, data) => {
      const qualityLevels: QualityLevel[] = data.levels.map(
        (level: Level, index: number) => ({
          index,
          height: level.height,
          label: `${level.height}p`,
        })
      );

      // Sort descending by resolution (highest first)
      qualityLevels.sort((a, b) => b.height - a.height);
      setLevels(qualityLevels);
    });

    hls.on(Hls.Events.LEVEL_SWITCHED, (_event, data) => {
      setAutoResolvedLevel(data.level);
      setCurrentLevel(hls.currentLevel);
    });

    hls.on(Hls.Events.ERROR, (_event, data) => {
      if (data.fatal) {
        switch (data.type) {
          case Hls.ErrorTypes.NETWORK_ERROR:
            // Try to recover from network errors
            hls.startLoad();
            break;
          case Hls.ErrorTypes.MEDIA_ERROR:
            hls.recoverMediaError();
            break;
          default:
            setError("A playback error occurred. Please try refreshing.");
            hls.destroy();
            break;
        }
      }
    });

    return () => {
      hls.destroy();
      hlsRef.current = null;
    };
  }, [hlsUrl]);

  function setQuality(levelIndex: number) {
    const hls = hlsRef.current;
    if (!hls) return;

    hls.currentLevel = levelIndex; // -1 = Auto
    setCurrentLevel(levelIndex);
  }

  function getCurrentLabel(): string {
    if (currentLevel === -1) {
      // Show the auto-selected resolution when in auto mode
      if (autoResolvedLevel >= 0 && levels.length > 0) {
        const activeLevel = levels.find((l) => l.index === autoResolvedLevel);
        return activeLevel ? `Auto (${activeLevel.label})` : "Auto";
      }
      return "Auto";
    }
    const level = levels.find((l) => l.index === currentLevel);
    return level ? level.label : "Auto";
  }

  if (error || hlsUnsupported) {
    return (
      <AspectRatio ratio="16/9" background="dark" center>
        <Text tone="muted">
          {error || "Your browser does not support HLS playback. Please try a modern browser."}
        </Text>
      </AspectRatio>
    );
  }

  const qualityMenuItems = [
    {
      label: currentLevel === -1 ? "Auto *" : "Auto",
      onClick: () => setQuality(-1),
    },
    ...levels.map((level) => ({
      label:
        currentLevel === level.index
          ? `${level.label} *`
          : level.label,
      onClick: () => setQuality(level.index),
    })),
  ];

  return (
    <Stack gap={2}>
      <AspectRatio ratio="16/9" background="dark">
        <video
          ref={videoRef}
          style={{ width: "100%", height: "100%", objectFit: "contain" }}
          controls
          playsInline
          crossOrigin="anonymous"
          poster={thumbnailUrl || undefined}
          onPlay={handlePlay}
        />
      </AspectRatio>

      {/* Quality selector — only show when HLS.js is active and levels are available */}
      {levels.length > 0 && (
        <Cluster justify="end">
          <Dropdown
            label={`Quality: ${getCurrentLabel()}`}
            items={qualityMenuItems}
          />
        </Cluster>
      )}
    </Stack>
  );
}
