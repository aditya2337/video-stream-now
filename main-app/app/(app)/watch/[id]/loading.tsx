import {
  Container,
  Stack,
  Skeleton,
  Divider,
  Cluster,
  SidebarLayout,
} from "@video/monochrome";

export default function WatchLoading() {
  return (
    <Container paddingY={6} maxWidth="lg">
      <SidebarLayout
        sidebarWidth={360}
        gap={6}
        sidebar={
          <Stack gap={4}>
            <Skeleton height={8} width="1/2" />
            {Array.from({ length: 4 }).map((_, i) => (
              <Cluster key={i} gap={3}>
                <Skeleton height={20} width="1/2" />
                <Stack gap={2}>
                  <Skeleton height={4} width="3/4" />
                  <Skeleton height={3} width="1/2" />
                </Stack>
              </Cluster>
            ))}
          </Stack>
        }
      >
        {/* Main content */}
        <Stack gap={5}>
          {/* Video player placeholder */}
          <Skeleton height={36} className="aspect-video" />

          {/* Title + meta */}
          <Stack gap={3}>
            <Skeleton height={8} width="3/4" />
            <Cluster justify="between">
              <Cluster gap={3}>
                <Skeleton height={4} width="1/4" />
              </Cluster>
              <Skeleton height={10} width="1/4" />
            </Cluster>
          </Stack>

          <Divider />

          {/* Uploader info */}
          <Cluster justify="between">
            <Cluster gap={3}>
              <Skeleton size={10} variant="circular" />
              <Stack gap={1}>
                <Skeleton height={4} width="1/2" />
              </Stack>
            </Cluster>
            <Skeleton height={10} width="1/4" />
          </Cluster>

          <Divider />

          {/* Description placeholder */}
          <Stack gap={2}>
            <Skeleton height={4} />
            <Skeleton height={4} width="3/4" />
            <Skeleton height={4} width="1/2" />
          </Stack>
        </Stack>
      </SidebarLayout>
    </Container>
  );
}
