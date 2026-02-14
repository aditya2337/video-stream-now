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
		`UPDATE videos SET status = $1, updated_at = NOW() WHERE id = $2`,
		status, videoID,
	)
	return err
}

// UpdateVideoReady marks a video as ready with all processed metadata.
func (d *DB) UpdateVideoReady(ctx context.Context, videoID string, hlsKey, thumbnailKey string, duration int) error {
	_, err := d.pool.Exec(ctx,
		`UPDATE videos SET 
			status = 'ready',
			hls_key = $1,
			thumbnail_key = $2,
			duration = $3,
			updated_at = NOW()
		WHERE id = $4`,
		hlsKey, thumbnailKey, duration, videoID,
	)
	return err
}

// UpdateVideoFailed marks a video as failed.
func (d *DB) UpdateVideoFailed(ctx context.Context, videoID string) error {
	return d.UpdateVideoStatus(ctx, videoID, "failed")
}

// VideoSearchData holds the metadata needed for Meilisearch indexing.
type VideoSearchData struct {
	Title        string
	Description  string
	UserID       string
	UserName     string
	ThumbnailKey string
	ViewCount    int
	LikeCount    int
	Categories   []string
	CreatedAt    int64 // Unix timestamp
}

// GetVideoForSearch fetches the video and user data needed for Meilisearch indexing.
func (d *DB) GetVideoForSearch(ctx context.Context, videoID string) (*VideoSearchData, error) {
	var data VideoSearchData
	err := d.pool.QueryRow(ctx,
		`SELECT v.title, COALESCE(v.description, ''), v.user_id,
		        COALESCE(u.name, ''), COALESCE(v.thumbnail_key, ''),
		        v.view_count, v.like_count,
		        EXTRACT(EPOCH FROM v.created_at)::bigint
		 FROM videos v
		 JOIN users u ON u.id = v.user_id
		 WHERE v.id = $1`,
		videoID,
	).Scan(
		&data.Title, &data.Description, &data.UserID,
		&data.UserName, &data.ThumbnailKey,
		&data.ViewCount, &data.LikeCount,
		&data.CreatedAt,
	)
	if err != nil {
		return nil, fmt.Errorf("get video for search: %w", err)
	}

	// Fetch category names
	rows, err := d.pool.Query(ctx,
		`SELECT c.slug FROM categories c
		 JOIN video_categories vc ON vc.category_id = c.id
		 WHERE vc.video_id = $1`,
		videoID,
	)
	if err != nil {
		return nil, fmt.Errorf("get video categories: %w", err)
	}
	defer rows.Close()

	for rows.Next() {
		var slug string
		if err := rows.Scan(&slug); err != nil {
			return nil, fmt.Errorf("scan category: %w", err)
		}
		data.Categories = append(data.Categories, slug)
	}

	return &data, nil
}
