import Alert from "@mui/material/Alert";
import type { Metadata } from "next";
import { getServerIntl } from "@/i18n/server";
import { notFound, redirect } from "next/navigation";
import { AdminShell } from "@/components/dashboard/AdminShell";
import { EventDetail } from "@/components/dashboard/EventDetail";
import {
  AdminApiError,
  type AdminAsset,
  type AdminEvent,
  adminFetch,
  getAdminToken,
  getCurrentUser,
} from "@/lib/admin-api";

export async function generateMetadata(): Promise<Metadata> {
  const intl = await getServerIntl();
  return {
    title: intl.formatMessage({ id: "dash.meta.event" }),
    robots: { index: false, follow: false },
  };
}

export default async function AdminEventPage({ params }: { params: Promise<{ id: string }> }) {
  if (!(await getAdminToken())) {
    redirect("/dashboard/login");
  }
  const { id } = await params;

  let data: { event: AdminEvent; assets: AdminAsset[] };
  try {
    data = await adminFetch(`/api/admin/events/${encodeURIComponent(id)}`);
  } catch (err) {
    if (err instanceof AdminApiError && err.status === 404) notFound();
    if (!(err instanceof AdminApiError)) throw err;
    return (
      <AdminShell>
        <Alert severity="error">
          {(await getServerIntl()).formatMessage({ id: "dash.load.event" }, { code: err.code })}
        </Alert>
      </AdminShell>
    );
  }

  const user = await getCurrentUser();
  return (
    <AdminShell>
      <EventDetail event={data.event} assets={data.assets} role={user.role} />
    </AdminShell>
  );
}
