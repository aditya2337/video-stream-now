import { randomUUID } from "crypto";
import Redis from "ioredis";
import protobuf from "protobufjs";

// ---------------------------------------------------------------------------
// Redis singleton
// ---------------------------------------------------------------------------

let redis: Redis | null = null;

function getRedis(): Redis {
  if (!redis) {
    redis = new Redis(process.env.REDIS_URL || "redis://localhost:6379", {
      maxRetriesPerRequest: 3,
      lazyConnect: true,
    });
  }
  return redis;
}

// ---------------------------------------------------------------------------
// Protobuf: asynq TaskMessage schema (matches internal/proto/asynq.proto)
// ---------------------------------------------------------------------------

const PROTO_DEFINITION = `
syntax = "proto3";
package asynq;

message TaskMessage {
  string type           = 1;
  bytes  payload        = 2;
  string id             = 3;
  string queue          = 4;
  int32  retry          = 5;
  int32  retried        = 6;
  string error_msg      = 7;
  int64  timeout        = 8;
  int64  deadline       = 9;
  string unique_key     = 10;
  int64  last_failed_at = 11;
  int64  retention      = 12;
  int64  completed_at   = 13;
  string group_key      = 14;
  map<string,string> headers = 15;
}
`;

const root = protobuf.parse(PROTO_DEFINITION).root;
const TaskMessageType = root.lookupType("asynq.TaskMessage");

// ---------------------------------------------------------------------------
// Lua scripts (from asynq rdb.go — immediate enqueue)
// ---------------------------------------------------------------------------

const ENQUEUE_SCRIPT = `
if redis.call("EXISTS", KEYS[1]) == 1 then
  return 0
end
redis.call("HSET", KEYS[1],
           "msg", ARGV[1],
           "state", "pending",
           "pending_since", ARGV[3])
redis.call("LPUSH", KEYS[2], ARGV[2])
return 1
`;

// ---------------------------------------------------------------------------
// Task types — keep in sync with Go worker constants
// ---------------------------------------------------------------------------

export const TaskTypes = {
  VIDEO_TRANSCODE: "video:transcode",
} as const;

// ---------------------------------------------------------------------------
// Payload types
// ---------------------------------------------------------------------------

export interface TranscodePayload {
  videoId: string;
  rawKey: string;
}

// ---------------------------------------------------------------------------
// Enqueue helper
// ---------------------------------------------------------------------------

interface EnqueueOptions {
  queue?: string;
  maxRetry?: number;
  /** Task timeout in seconds (default: 3600 = 1 hour) */
  timeout?: number;
}

/**
 * Enqueue a task for the Go asynq worker.
 *
 * Serializes the task using protobuf in the exact wire format that asynq
 * expects, then pushes it into Redis using the same Lua script the Go
 * client uses. This lets us enqueue jobs from Next.js server actions
 * without needing a Go client.
 */
export async function enqueueTask(
  taskType: string,
  payload: unknown,
  options?: EnqueueOptions
): Promise<string> {
  const client = getRedis();
  const queue = options?.queue ?? "default";
  const taskId = randomUUID();
  const timeout = options?.timeout ?? 3600; // 1 hour — video transcoding can be slow
  const maxRetry = options?.maxRetry ?? 3;

  // Encode the TaskMessage protobuf
  const payloadBytes = Buffer.from(JSON.stringify(payload));
  const message = TaskMessageType.create({
    type: taskType,
    payload: payloadBytes,
    id: taskId,
    queue,
    retry: maxRetry,
    retried: 0,
    errorMsg: "",
    lastFailedAt: 0,
    timeout,
    deadline: 0,
    uniqueKey: "",
    groupKey: "",
    retention: 0,
    completedAt: 0,
    headers: {},
  });
  const encoded = Buffer.from(TaskMessageType.encode(message).finish());

  // Register the queue with asynq
  await client.sadd("asynq:queues", queue);

  // Enqueue using the same Lua script as asynq
  const taskKey = `asynq:{${queue}}:t:${taskId}`;
  const pendingKey = `asynq:{${queue}}:pending`;
  const nowNano = (BigInt(Date.now()) * BigInt(1_000_000)).toString();

  const result = await client.eval(
    ENQUEUE_SCRIPT,
    2,
    taskKey,
    pendingKey,
    encoded,
    taskId,
    nowNano
  );

  if (result === 0) {
    throw new Error(`Failed to enqueue task: ID conflict (${taskId})`);
  }

  return taskId;
}

// ---------------------------------------------------------------------------
// Convenience: enqueue a video transcode job
// ---------------------------------------------------------------------------

export async function enqueueTranscodeJob(
  payload: TranscodePayload
): Promise<string> {
  return enqueueTask(TaskTypes.VIDEO_TRANSCODE, payload, {
    queue: "default",
    maxRetry: 3,
    timeout: 3600, // 1 hour max for transcoding
  });
}
