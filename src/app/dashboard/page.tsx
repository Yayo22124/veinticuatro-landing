import Alert from "@mui/material/Alert";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminShell } from "@/components/dashboard/AdminShell";
import { EventsDashboard } from "@/components/dashboard/EventsDashboard";
import { AdminApiError, adminFetch, type AdminEvent, getAdminToken } from "@/lib/admin-api";

export const metadata: Metadata = {
  title: "Admin — veinticuatro studio",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  if (!(await getAdminToken())) {
    redirect("/dashboard/login");
  }

  let events: AdminEvent[] = [];
  let error: string | null = null;
  try {
    ({ events } = await adminFetch<{ events: AdminEvent[] }>("/api/admin/events"));
  } catch (err) {
    if (!(err instanceof AdminApiError)) throw err;
    error = err.code;
  }

  return (
    <AdminShell>
      {error ? (
        <Alert severity="error">No se pudieron cargar los eventos ({error}).</Alert>
      ) : (
        <EventsDashboard events={events} />
      )}
    </AdminShell>
  );
}
