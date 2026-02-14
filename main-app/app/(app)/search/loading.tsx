import {
  Container,
  Stack,
  Grid,
  Heading,
  Skeleton,
  Card,
  CardBody,
} from "@video/monochrome";

export default function SearchLoading() {
  return (
    <Container paddingY={10}>
      <Stack gap={6}>
        <Heading level={2}>Search</Heading>
        {/* Search input placeholder */}
        <Skeleton height={10} />
        {/* Results grid */}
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
    </Container>
  );
}
