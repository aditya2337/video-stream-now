import {
  Container,
  Stack,
  Heading,
  Skeleton,
  Cluster,
  Divider,
  Grid,
  Card,
  CardBody,
} from "@video/monochrome";

export default function ChannelLoading() {
  return (
    <Container paddingY={6}>
      <Stack gap={6}>
        {/* Channel header */}
        <Cluster justify="between">
          <Cluster gap={4}>
            <Skeleton size={16} variant="circular" />
            <Stack gap={2}>
              <Skeleton height={8} width="3/4" />
              <Skeleton height={4} width="1/2" />
            </Stack>
          </Cluster>
          <Skeleton height={10} width="1/4" />
        </Cluster>

        <Divider />

        {/* Videos section */}
        <Stack gap={4}>
          <Heading level={4}>Videos</Heading>
          <Grid columns={{ base: 1, sm: 2, lg: 3 }} gap={5}>
            {Array.from({ length: 6 }).map((_, i) => (
              <Card key={i}>
                <CardBody>
                  <Stack gap={3}>
                    <Skeleton height={36} />
                    <Skeleton height={4} width="3/4" />
                    <Skeleton height={3} width="1/2" />
                  </Stack>
                </CardBody>
              </Card>
            ))}
          </Grid>
        </Stack>
      </Stack>
    </Container>
  );
}
