import type { Metadata } from "next";
import { getServerIntl } from "@/i18n/server";
import { redirect } from "next/navigation";
import { AdminLoginForm } from "@/components/dashboard/AdminLoginForm";
import { getAdminToken, isAdminApiConfigured } from "@/lib/admin-api";

export async function generateMetadata(): Promise<Metadata> {
  const intl = await getServerIntl();
  return {
    title: intl.formatMessage({ id: "dash.meta.admin" }),
    robots: { index: false, follow: false },
  };
}

export default async function AdminLoginPage() {
  if (await getAdminToken()) {
    redirect("/dashboard");
  }
  return <AdminLoginForm apiConfigured={isAdminApiConfigured()} />;
}
