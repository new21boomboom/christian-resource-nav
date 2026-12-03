import "server-only";

import { connection } from "next/server";
import { cache } from "react";
import { getSettings } from "@/lib/repositories/catalog";

export const getPublicSettings = cache(async () => {
  await connection();
  return getSettings();
});

export async function generatePublicMetadata() {
  const { siteName } = await getPublicSettings();
  return { title: siteName };
}
