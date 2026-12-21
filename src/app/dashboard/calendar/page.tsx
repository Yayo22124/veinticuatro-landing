import type { Metadata } from "next";
import { getServerIntl } from "@/i18n/server";
import { redirect } from "next/navigation";
import { AdminShell } from "@/components/dashboard/AdminShell";
import { CalendarView } from "@/components/dashboard/CalendarView";
import { getAdminToken } from "@/lib/admin-api";

export async function generateMetadata(): Promise<Metadata> {
  const intl = await getServerIntl();
  return {
    title: intl.formatMessage({ id: "dash.meta.calendar" }),
    robots: { index: false, follow: false },
  };
}

export default async function CalendarPage() {
  if (!(await getAdminToken())) {
    redirect("/dashboard/login");
  }
  return (
    <AdminShell>
      <CalendarView />
    </AdminShell>
  );
}
