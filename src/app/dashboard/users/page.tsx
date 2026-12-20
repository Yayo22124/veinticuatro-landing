import Alert from "@mui/material/Alert";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminShell } from "@/components/dashboard/AdminShell";
import { UsersDashboard } from "@/components/dashboard/UsersDashboard";
import {
  AdminApiError,
  adminFetch,
  type AdminInvitation,
  type AdminUser,
  getAdminToken,
  getCurrentUser,
} from "@/lib/admin-api";

export const metadata: Metadata = {
  title: "Usuarios — Admin veinticuatro studio",
  robots: { index: false, follow: false },
};

export default async function UsersPage() {
  if (!(await getAdminToken())) {
    redirect("/dashboard/login");
  }
  const me = await getCurrentUser();
  if (me.role !== "sysadmin") {
    redirect("/dashboard");
  }

  let data: { users: AdminUser[]; pendingInvitations: AdminInvitation[] } | null = null;
  let error: string | null = null;
  try {
    data = await adminFetch("/api/users");
  } catch (err) {
    if (!(err instanceof AdminApiError)) throw err;
    error = err.code;
  }

  return (
    <AdminShell>
      {data ? (
        <UsersDashboard users={data.users} invitations={data.pendingInvitations} currentUserId={me.id} />
      ) : (
        <Alert severity="error">No se pudieron cargar los usuarios ({error}).</Alert>
      )}
    </AdminShell>
  );
}
