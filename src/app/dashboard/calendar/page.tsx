import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminShell } from "@/components/dashboard/AdminShell";
import { CalendarView } from "@/components/dashboard/CalendarView";
import { getAdminToken } from "@/lib/admin-api";

export const metadata: Metadata = {
  title: "Calendario — Admin veinticuatro studio",
  robots: { index: false, follow: false },
};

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
