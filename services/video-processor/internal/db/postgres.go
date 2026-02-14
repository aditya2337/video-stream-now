package db

import (
	"context"
	"fmt"
	"time"

	"github.com/jackc/pgx/v5/pgxpool"
)

// DB wraps a PostgreSQL connection pool.
type DB struct {
	pool *pgxpool.Pool
}

// New creates a new database connection pool.
func New(databaseURL string) (*DB, error) {
	config, err := pgxpool.ParseConfig(databaseURL)
	if err != nil {
		return nil, fmt.Errorf("parse database URL: %w", err)
	}

	config.MaxConns = 5
	config.MinConns = 1
	config.MaxConnLifetime = 30 * time.Minute

	pool, err := pgxpool.NewWithConfig(context.Background(), config)
	if err != nil {
		return nil, fmt.Errorf("create pool: %w", err)
	}

	// Verify connectivity
	if err := pool.Ping(context.Background()); err != nil {
		pool.Close()
		return nil, fmt.Errorf("ping database: %w", err)
	}

	return &DB{pool: pool}, nil
}

// Close shuts down the connection pool.
func (d *DB) Close() {
	d.pool.Close()
}

// UpdateVideoStatus sets the video status (e.g. "processing", "ready", "failed").
func (d *DB) UpdateVideoStatus(ctx context.Context, videoID, status string) error {
	_, err := d.pool.Exec(ctx,
		`UPDATE videos SET status = $1, "updatedAt" = NOW() WHERE id = $2`,
		status, videoID,
	)
	return err
}

// UpdateVideoReady marks a video as ready with all processed metadata.
func (d *DB) UpdateVideoReady(ctx context.Context, videoID string, hlsKey, thumbnailKey string, duration int) error {
	_, err := d.pool.Exec(ctx,
		`UPDATE videos SET 
			status = 'ready',
			"hlsKey" = $1,
			"thumbnailKey" = $2,
			duration = $3,
			"updatedAt" = NOW()
		WHERE id = $4`,
		hlsKey, thumbnailKey, duration, videoID,
	)
	return err
}

// UpdateVideoFailed marks a video as failed.
func (d *DB) UpdateVideoFailed(ctx context.Context, videoID string) error {
	return d.UpdateVideoStatus(ctx, videoID, "failed")
}
