import {
  S3Client,
  PutObjectCommand,
  DeleteObjectCommand,
  ListObjectsV2Command,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

/**
 * Provider-agnostic S3-compatible storage client.
 *
 * Works with MinIO (local dev), Cloudflare R2, and AWS S3.
 * Switch providers by changing the S3_* environment variables —
 * no code changes required.
 */
export const s3 = new S3Client({
  region: process.env.S3_REGION || "us-east-1",
  endpoint: process.env.S3_ENDPOINT!,
  credentials: {
    accessKeyId: process.env.S3_ACCESS_KEY_ID!,
    secretAccessKey: process.env.S3_SECRET_ACCESS_KEY!,
  },
  forcePathStyle: true, // Required for MinIO; harmless for R2/S3
});

const BUCKET = process.env.S3_BUCKET_NAME!;

/**
 * Generate a presigned PUT URL for uploading a raw video.
 * The URL is valid for 1 hour.
 */
export async function getUploadPresignedUrl(key: string, contentType: string) {
  const command = new PutObjectCommand({
    Bucket: BUCKET,
    Key: key,
    ContentType: contentType,
  });

  return getSignedUrl(s3, command, { expiresIn: 3600 });
}

/**
 * Build a public URL for an object in the bucket.
 *
 * - MinIO:  http://localhost:9000/video-streaming/{key}
 * - R2:    https://<custom-domain>/{key}
 * - S3:    https://<bucket>.s3.<region>.amazonaws.com/{key}
 */
export function getPublicUrl(key: string) {
  const base = process.env.S3_PUBLIC_URL!;
  return `${base}/${key}`;
}

/**
 * Delete a single object from the bucket.
 */
export async function deleteObject(key: string) {
  await s3.send(
    new DeleteObjectCommand({
      Bucket: BUCKET,
      Key: key,
    })
  );
}

/**
 * Delete all objects under a prefix (e.g. "raw/{videoId}/" or "processed/{videoId}/").
 * S3 doesn't have "delete folder", so we list + delete each object.
 */
async function deletePrefix(prefix: string) {
  let continuationToken: string | undefined;

  do {
    const listing = await s3.send(
      new ListObjectsV2Command({
        Bucket: BUCKET,
        Prefix: prefix,
        ContinuationToken: continuationToken,
      })
    );

    if (listing.Contents) {
      await Promise.all(
        listing.Contents.map((obj) =>
          obj.Key ? deleteObject(obj.Key) : Promise.resolve()
        )
      );
    }

    continuationToken = listing.NextContinuationToken;
  } while (continuationToken);
}

/**
 * Delete all storage objects associated with a video.
 * Cleans up raw upload, processed HLS files, and thumbnail.
 */
export async function deleteObjects(
  rawKey: string | null,
  hlsKey: string | null,
  thumbnailKey: string | null
) {
  const promises: Promise<void>[] = [];

  // Delete raw upload file
  if (rawKey) {
    promises.push(deleteObject(rawKey));
  }

  // Delete processed HLS directory (all segments + playlists)
  // hlsKey is like "processed/{videoId}/master.m3u8", so delete the whole prefix
  if (hlsKey) {
    const prefix = hlsKey.substring(0, hlsKey.lastIndexOf("/") + 1);
    promises.push(deletePrefix(prefix));
  } else if (rawKey) {
    // Even if hlsKey isn't set, try cleaning up the processed directory
    // rawKey is "raw/{videoId}/filename.mp4" → videoId is the second segment
    const videoId = rawKey.split("/")[1];
    if (videoId) {
      promises.push(deletePrefix(`processed/${videoId}/`));
    }
  }

  // Delete thumbnail (if not already covered by the prefix deletion above)
  if (thumbnailKey && !hlsKey) {
    promises.push(deleteObject(thumbnailKey));
  }

  await Promise.all(promises);
}
