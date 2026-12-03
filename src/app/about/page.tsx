import { AboutContent } from "@/components/about-client";
import { generatePublicMetadata, getPublicSettings } from "@/lib/public-settings";

export const instant = false;
export const generateMetadata = generatePublicMetadata;

export default async function AboutPage() {
  const settings = await getPublicSettings();
  return <AboutContent settings={settings} />;
}
