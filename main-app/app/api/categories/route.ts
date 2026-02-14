import { db } from "@/lib/db";
import { categories } from "@/lib/db/schema";
import { NextResponse } from "next/server";

export async function GET() {
  const allCategories = await db
    .select()
    .from(categories)
    .orderBy(categories.name);

  return NextResponse.json(allCategories);
}
