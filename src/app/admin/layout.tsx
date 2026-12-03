import { generatePublicMetadata } from "@/lib/public-settings";

export const instant = false;
export const generateMetadata = generatePublicMetadata;

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return children;
}
