# Build stage
FROM golang:1.24-alpine AS builder

WORKDIR /app

# Install build dependencies
RUN apk add --no-cache git

# Copy go module files first for better caching
COPY go.mod go.sum ./
RUN go mod download

# Copy source code
COPY . .

# Build the worker binary
RUN CGO_ENABLED=0 GOOS=linux go build -o /worker ./cmd/worker

# Runtime stage
FROM alpine:3.21

# Install FFmpeg (required for transcoding)
RUN apk add --no-cache ffmpeg ca-certificates

# Copy the compiled binary
COPY --from=builder /worker /usr/local/bin/worker

# Create a non-root user
RUN adduser -D -g '' worker
USER worker

# Create temp directory for video processing
RUN mkdir -p /tmp/transcode

ENTRYPOINT ["worker"]
