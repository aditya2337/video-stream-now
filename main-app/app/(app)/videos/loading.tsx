import {
  Container,
  Stack,
  Grid,
  Heading,
  Text,
  Cluster,
  Skeleton,
  Card,
  CardBody,
} from "@video/monochrome";

export default function VideosLoading() {
  return (
    <Container paddingY={10}>
      <Stack gap={6}>
        <Cluster justify="between" align="center">
          <Stack gap={1}>
            <Heading level={2}>My Videos</Heading>
            <Text size="sm" tone="muted">
              Manage your uploaded videos.
            </Text>
          </Stack>
          <Skeleton height={10} width="1/4" />
        </Cluster>
        <Grid columns={{ base: 1, sm: 2, lg: 3 }} gap={5}>
          {Array.from({ length: 6 }).map((_, i) => (
            <Card key={i}>
              <CardBody>
                <Stack gap={3}>
                  <Skeleton height={36} />
                  <Skeleton height={4} width="3/4" />
                  <Skeleton height={3} width="1/2" />
                  <Skeleton height={3} width="1/3" />
                </Stack>
              </CardBody>
            </Card>
          ))}
        </Grid>
      </Stack>
    </Container>
  );
}
