package main

import (
	"context"
	"log"
	"os"
	"os/signal"
	"syscall"

	"github.com/hibiken/asynq"
	"github.com/video-streaming/video-processor/internal/db"
	"github.com/video-streaming/video-processor/internal/search"
	"github.com/video-streaming/video-processor/internal/storage"
	"github.com/video-streaming/video-processor/internal/tasks"
)

func main() {
	// Load config from environment
	redisURL := envOrDefault("REDIS_URL", "redis://localhost:6379")
	databaseURL := mustEnv("DATABASE_URL")
	s3Endpoint := envOrDefault("S3_ENDPOINT", "http://localhost:9000")
	s3Region := envOrDefault("S3_REGION", "us-east-1")
	s3AccessKey := envOrDefault("S3_ACCESS_KEY_ID", "minioadmin")
	s3SecretKey := envOrDefault("S3_SECRET_ACCESS_KEY", "minioadmin")
	s3Bucket := envOrDefault("S3_BUCKET_NAME", "video-streaming")
	meiliURL := envOrDefault("MEILISEARCH_URL", "http://localhost:7700")
	meiliKey := os.Getenv("MEILISEARCH_API_KEY") // Optional in dev

	// Initialize dependencies
	database, err := db.New(databaseURL)
	if err != nil {
		log.Fatalf("Failed to connect to database: %v", err)
	}
	defer database.Close()

	s3Client, err := storage.New(storage.Config{
		Endpoint:  s3Endpoint,
		Region:    s3Region,
		AccessKey: s3AccessKey,
		SecretKey: s3SecretKey,
		Bucket:    s3Bucket,
	})
	if err != nil {
		log.Fatalf("Failed to create S3 client: %v", err)
	}

	// Initialize Meilisearch client (optional — won't block transcoding if unavailable)
	var searchClient *search.Client
	searchClient, err = search.New(meiliURL, meiliKey)
	if err != nil {
		log.Printf("WARNING: Meilisearch unavailable, search indexing disabled: %v", err)
		searchClient = nil
	}

	// Create the transcoding handler
	handler := tasks.NewTranscodeHandler(database, s3Client, searchClient)

	// Parse Redis connection
	redisOpt, err := asynq.ParseRedisURI(redisURL)
	if err != nil {
		log.Fatalf("Failed to parse Redis URL: %v", err)
	}

	// Create asynq server (worker)
	srv := asynq.NewServer(
		redisOpt,
		asynq.Config{
			Concurrency: 2, // Process up to 2 videos at a time
			Queues: map[string]int{
				"default": 10,
			},
			ErrorHandler: asynq.ErrorHandlerFunc(func(ctx context.Context, task *asynq.Task, err error) {
				log.Printf("ERROR processing task (type=%s): %v", task.Type(), err)
			}),
		},
	)

	// Register task handlers
	mux := asynq.NewServeMux()
	mux.HandleFunc(tasks.TypeVideoTranscode, handler.HandleTranscode)

	// Handle graceful shutdown
	go func() {
		sigCh := make(chan os.Signal, 1)
		signal.Notify(sigCh, syscall.SIGINT, syscall.SIGTERM)
		sig := <-sigCh
		log.Printf("Received signal %v, shutting down...", sig)
		srv.Shutdown()
	}()

	log.Println("Video processor worker starting...")
	log.Printf("  Redis:       %s", redisURL)
	log.Printf("  Database:    %s", maskDSN(databaseURL))
	log.Printf("  S3:          %s/%s", s3Endpoint, s3Bucket)
	if searchClient != nil {
		log.Printf("  Meilisearch: %s", meiliURL)
	} else {
		log.Println("  Meilisearch: disabled")
	}

	if err := srv.Run(mux); err != nil {
		log.Fatalf("Worker failed: %v", err)
	}
}

func envOrDefault(key, defaultVal string) string {
	if v := os.Getenv(key); v != "" {
		return v
	}
	return defaultVal
}

func mustEnv(key string) string {
	v := os.Getenv(key)
	if v == "" {
		log.Fatalf("Required environment variable %s is not set", key)
	}
	return v
}

// maskDSN hides the password in a database URL for logging
func maskDSN(dsn string) string {
	// Simple masking: show the scheme and host but hide credentials
	if len(dsn) > 20 {
		return dsn[:20] + "..."
	}
	return "***"
}
