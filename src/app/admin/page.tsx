import { redirect } from "next/navigation";
import { connection } from "next/server";
import { AdminConsole } from "@/components/admin-console";
import { getSession, hasAdmin } from "@/lib/auth";
import { getDashboard } from "@/lib/repositories/admin";

export const instant = false;

export default async function AdminPage() {
  await connection();
  if (!(await getSession())) redirect(hasAdmin() ? "/admin/login" : "/admin/setup");
  return <AdminConsole initialDashboard={getDashboard()} />;
}
