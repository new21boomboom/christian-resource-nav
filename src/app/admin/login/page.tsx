import { AdminAuthForm } from "@/components/admin-auth-form";
import { getPublicSettings } from "@/lib/public-settings";

export const instant = false;

export default async function AdminLoginPage() {
  const { siteName } = await getPublicSettings();
  return <AdminAuthForm mode="login" siteName={siteName} />;
}
