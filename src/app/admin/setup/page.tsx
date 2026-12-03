import { AdminAuthForm } from "@/components/admin-auth-form";
import { getPublicSettings } from "@/lib/public-settings";

export const instant = false;

export default async function AdminSetupPage() {
  const { siteName } = await getPublicSettings();
  return <AdminAuthForm mode="setup" siteName={siteName} />;
}
