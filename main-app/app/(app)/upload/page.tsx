"use client";

import { useState, useCallback, type DragEvent } from "react";
import { useRouter } from "next/navigation";
import { useQuery, useMutation } from "@tanstack/react-query";
import {
  Container,
  Stack,
  Heading,
  Text,
  Input,
  Textarea,
  Select,
  Button,
  Progress,
  Alert,
  DropZone,
  Cluster,
} from "@video/monochrome";
import { createVideo, confirmUpload } from "@/lib/actions/video";

type Category = {
  id: string;
  name: string;
  slug: string;
};

type UploadStep = "select" | "details" | "uploading" | "done";

export default function UploadPage() {
  const router = useRouter();

  // State
  const [step, setStep] = useState<UploadStep>("select");
  const [file, setFile] = useState<File | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [visibility, setVisibility] = useState<
    "public" | "unlisted" | "private"
  >("public");
  const [categoryId, setCategoryId] = useState("");
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  // Fetch categories
  const { data: categories = [] } = useQuery<Category[]>({
    queryKey: ["categories"],
    queryFn: async () => {
      const res = await fetch("/api/categories");
      if (!res.ok) throw new Error("Failed to fetch categories");
      return res.json();
    },
  });

  // Handle file selection
  const handleFileSelect = useCallback((files: FileList) => {
    const selected = files[0];
    if (!selected) return;

    const allowedTypes = [
      "video/mp4",
      "video/webm",
      "video/quicktime",
      "video/x-msvideo",
      "video/x-matroska",
    ];
    if (!allowedTypes.includes(selected.type)) {
      setError("Unsupported file type. Allowed: MP4, WebM, MOV, AVI, MKV");
      return;
    }

    setError(null);
    setFile(selected);
    setTitle(selected.name.replace(/\.[^/.]+$/, "")); // Default title from filename
    setStep("details");
  }, []);

  // Upload mutation
  const uploadMutation = useMutation({
    mutationFn: async () => {
      if (!file) throw new Error("No file selected");

      // Step 1: Create video record and get presigned URL
      const { videoId, uploadUrl } = await createVideo({
        title: title.trim(),
        description: description.trim() || undefined,
        visibility,
        categoryIds: categoryId ? [categoryId] : undefined,
        fileName: file.name,
        contentType: file.type,
      });

      // Step 2: Upload file directly to storage via presigned URL
      await new Promise<void>((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open("PUT", uploadUrl);
        xhr.setRequestHeader("Content-Type", file.type);

        xhr.upload.onprogress = (e) => {
          if (e.lengthComputable) {
            setUploadProgress(Math.round((e.loaded / e.total) * 100));
          }
        };

        xhr.onload = () => {
          if (xhr.status >= 200 && xhr.status < 300) {
            resolve();
          } else {
            reject(new Error(`Upload failed with status ${xhr.status}`));
          }
        };

        xhr.onerror = () => reject(new Error("Upload failed"));
        xhr.send(file);
      });

      // Step 3: Confirm upload
      await confirmUpload(videoId);

      return videoId;
    },
    onSuccess: () => {
      setStep("done");
    },
    onError: (err: Error) => {
      setError(err.message);
      setStep("details");
      setUploadProgress(0);
    },
  });

  const handleSubmit = (e: React.SubmitEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError("Title is required");
      return;
    }
    setError(null);
    setStep("uploading");
    uploadMutation.mutate();
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    if (bytes < 1024 * 1024 * 1024)
      return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
  };

  return (
    <Container paddingY={10}>
      <Stack gap={6}>
        <Heading level={2}>Upload video</Heading>

        {error && <Alert tone="danger">{error}</Alert>}

        {/* Step 1: File selection */}
        {step === "select" && (
          <DropZone
            accept="video/mp4,video/webm,video/quicktime,video/x-msvideo,video/x-matroska"
            active={dragActive}
            onFileSelect={handleFileSelect}
            onDragOver={(e: DragEvent<HTMLDivElement>) => {
              e.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={() => setDragActive(false)}
          >
            <Stack gap={2}>
              <Text size="lg" weight="semibold" className="text-center">
                Drag and drop a video file
              </Text>
              <Text size="sm" tone="muted" className="text-center">
                Or click to browse. Supports MP4, WebM, MOV, AVI, MKV.
              </Text>
            </Stack>
          </DropZone>
        )}

        {/* Step 2: Metadata form */}
        {step === "details" && file && (
          <Stack gap={6}>
            <Stack gap={1}>
              <Text size="sm" weight="semibold">
                Selected file
              </Text>
              <Text size="sm" tone="muted">
                {file.name} ({formatFileSize(file.size)})
              </Text>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setFile(null);
                  setStep("select");
                  setError(null);
                }}
              >
                Change file
              </Button>
            </Stack>

            <form onSubmit={handleSubmit}>
              <Stack gap={5}>
                <Input
                  label="Title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Give your video a title"
                  required
                />

                <Textarea
                  label="Description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe your video (optional)"
                  rows={4}
                />

                <Select
                  label="Visibility"
                  value={visibility}
                  onChange={(e) =>
                    setVisibility(
                      e.target.value as "public" | "unlisted" | "private"
                    )
                  }
                >
                  <option value="public">Public</option>
                  <option value="unlisted">Unlisted</option>
                  <option value="private">Private</option>
                </Select>

                <Select
                  label="Category"
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  hint="Optional"
                >
                  <option value="">Select a category</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </Select>

                <Cluster gap={3}>
                  <Button type="submit" disabled={!title.trim()}>
                    Upload
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setFile(null);
                      setStep("select");
                      setTitle("");
                      setDescription("");
                      setError(null);
                    }}
                  >
                    Cancel
                  </Button>
                </Cluster>
              </Stack>
            </form>
          </Stack>
        )}

        {/* Step 3: Upload progress */}
        {step === "uploading" && (
          <Stack gap={4}>
            <Text weight="semibold">Uploading{file ? `: ${file.name}` : ""}...</Text>
            <Progress value={uploadProgress} />
            <Text size="sm" tone="muted">
              {uploadProgress}% complete
            </Text>
          </Stack>
        )}

        {/* Step 4: Done */}
        {step === "done" && (
          <Stack gap={4}>
            <Alert>
              Upload complete! Your video is now being processed.
            </Alert>
            <Cluster gap={3}>
              <Button
                onClick={() => {
                  setFile(null);
                  setStep("select");
                  setTitle("");
                  setDescription("");
                  setUploadProgress(0);
                  setError(null);
                }}
              >
                Upload another
              </Button>
              <Button variant="outline" onClick={() => router.push("/")}>
                Go to dashboard
              </Button>
            </Cluster>
          </Stack>
        )}
      </Stack>
    </Container>
  );
}
