package search

import (
	"fmt"

	"github.com/meilisearch/meilisearch-go"
)

const IndexName = "videos"

// VideoDocument is the Meilisearch document schema for a video.
type VideoDocument struct {
	ID           string   `json:"id"`
	Title        string   `json:"title"`
	Description  string   `json:"description"`
	UserID       string   `json:"userId"`
	UserName     string   `json:"userName"`
	Duration     int      `json:"duration"`
	ViewCount    int      `json:"viewCount"`
	LikeCount    int      `json:"likeCount"`
	ThumbnailKey string   `json:"thumbnailKey"`
	Categories   []string `json:"categories"`
	CreatedAt    int64    `json:"createdAt"` // Unix timestamp for sorting
}

// Client wraps the Meilisearch SDK client.
type Client struct {
	ms meilisearch.ServiceManager
}

// New creates a Meilisearch client and ensures the videos index exists
// with the correct settings.
func New(url, apiKey string) (*Client, error) {
	ms := meilisearch.New(url, meilisearch.WithAPIKey(apiKey))

	c := &Client{ms: ms}

	// Create index if it doesn't exist (idempotent)
	_, err := ms.CreateIndex(&meilisearch.IndexConfig{
		Uid:        IndexName,
		PrimaryKey: "id",
	})
	if err != nil {
		// Ignore "index already exists" errors
		if merr, ok := err.(*meilisearch.Error); ok && merr.MeilisearchApiError.Code == "index_already_exists" {
			// fine
		} else {
			return nil, fmt.Errorf("create index: %w", err)
		}
	}

	// Configure searchable and filterable attributes
	idx := ms.Index(IndexName)

	_, err = idx.UpdateSearchableAttributes(&[]string{
		"title",
		"description",
		"userName",
	})
	if err != nil {
		return nil, fmt.Errorf("update searchable attributes: %w", err)
	}

	_, err = idx.UpdateFilterableAttributes(&[]interface{}{
		"userId",
		"categories",
		"createdAt",
	})
	if err != nil {
		return nil, fmt.Errorf("update filterable attributes: %w", err)
	}

	_, err = idx.UpdateSortableAttributes(&[]string{
		"createdAt",
		"viewCount",
		"likeCount",
	})
	if err != nil {
		return nil, fmt.Errorf("update sortable attributes: %w", err)
	}

	return c, nil
}

// IndexVideo adds or updates a video document in the search index.
func (c *Client) IndexVideo(doc VideoDocument) error {
	idx := c.ms.Index(IndexName)
	primaryKey := "id"
	_, err := idx.AddDocuments([]VideoDocument{doc}, &meilisearch.DocumentOptions{
		PrimaryKey: &primaryKey,
	})
	if err != nil {
		return fmt.Errorf("index video: %w", err)
	}
	return nil
}

// DeleteVideo removes a video document from the search index.
func (c *Client) DeleteVideo(videoID string) error {
	idx := c.ms.Index(IndexName)
	_, err := idx.DeleteDocument(videoID, nil)
	if err != nil {
		return fmt.Errorf("delete video from index: %w", err)
	}
	return nil
}
