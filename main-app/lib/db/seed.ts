import { config } from "dotenv";
config({ path: ".env.local" });

import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { categories } from "./schema";

const CATEGORIES = [
  { name: "Music", slug: "music" },
  { name: "Gaming", slug: "gaming" },
  { name: "Education", slug: "education" },
  { name: "Entertainment", slug: "entertainment" },
  { name: "Sports", slug: "sports" },
  { name: "News", slug: "news" },
  { name: "Science & Technology", slug: "science-technology" },
  { name: "Comedy", slug: "comedy" },
  { name: "Film & Animation", slug: "film-animation" },
  { name: "How-to & Style", slug: "how-to-style" },
  { name: "People & Blogs", slug: "people-blogs" },
  { name: "Pets & Animals", slug: "pets-animals" },
  { name: "Travel & Events", slug: "travel-events" },
  { name: "Autos & Vehicles", slug: "autos-vehicles" },
] as const;

async function seed() {
  const client = postgres(process.env.DATABASE_URL!);
  const db = drizzle(client);

  console.log("Seeding categories...");

  await db
    .insert(categories)
    .values(
      CATEGORIES.map((c) => ({
        id: crypto.randomUUID(),
        name: c.name,
        slug: c.slug,
      }))
    )
    .onConflictDoNothing();

  console.log(`Seeded ${CATEGORIES.length} categories.`);

  await client.end();
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
