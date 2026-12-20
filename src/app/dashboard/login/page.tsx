import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminLoginForm } from "@/components/dashboard/AdminLoginForm";
import { getAdminToken, isAdminApiConfigured } from "@/lib/admin-api";

export const metadata: Metadata = {
  title: "Admin — veinticuatro studio",
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage() {
  if (await getAdminToken()) {
    redirect("/dashboard");
  }
  return <AdminLoginForm apiConfigured={isAdminApiConfigured()} />;
}
