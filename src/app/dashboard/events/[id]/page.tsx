import Alert from "@mui/material/Alert";
import type { Metadata } from "next";
import { getServerIntl } from "@/i18n/server";
import { notFound, redirect } from "next/navigation";
import { AdminShell } from "@/components/dashboard/AdminShell";
import { EventDetail } from "@/components/dashboard/EventDetail";
import type { EventDocumentsData } from "@/components/dashboard/documents/EventDocuments";
import {
  AdminApiError,
  type AdminAsset,
  type AdminEvent,
  adminFetch,
  getAdminToken,
  getCurrentUser,
} from "@/lib/admin-api";
import type { ContractOverview, ContractTerms, EventDocument } from "@/lib/contract-types";

/** Documents and contract load on their own: a failure there never hides the gallery tools. */
async function loadDocuments(id: string): Promise<{ data: EventDocumentsData | null; error: string | null }> {
  const path = `/api/admin/events/${encodeURIComponent(id)}`;
  try {
    const [docs, contract] = await Promise.all([
      adminFetch<{ documents: EventDocument[]; contract: ContractOverview }>(`${path}/documents`),
      adminFetch<{ contract: ContractOverview; defaults: ContractTerms }>(`${path}/contract`),
    ]);
    return { data: { documents: docs.documents, contract: docs.contract, defaults: contract.defaults }, error: null };
  } catch (err) {
    if (err instanceof AdminApiError) return { data: null, error: err.code };
    throw err;
  }
}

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

  const [user, documents] = await Promise.all([getCurrentUser(), loadDocuments(id)]);
  return (
    <AdminShell>
      <EventDetail
        event={data.event}
        assets={data.assets}
        role={user.role}
        documents={documents.data}
        documentsError={documents.error}
      />
    </AdminShell>
  );
}
