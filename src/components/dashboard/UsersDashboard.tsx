"use client";

import PersonAddAlt1OutlinedIcon from "@mui/icons-material/PersonAddAlt1Outlined";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { useRouter } from "next/navigation";
import { type FormEvent, useState, useTransition } from "react";
import { inviteUserAction, revokeInvitationAction } from "@/app/dashboard/actions";
import type { AdminInvitation, AdminUser } from "@/lib/admin-api";
import { useDashboardIntl } from "@/lib/use-dashboard-intl";

type Message = { severity: "success" | "warning" | "error"; text: string };

interface UsersDashboardProps {
  users: AdminUser[];
  invitations: AdminInvitation[];
  currentUserId: string;
}

export function UsersDashboard({ users, invitations, currentUserId }: UsersDashboardProps) {
  const router = useRouter();
  const { t, error: errorText, date, role } = useDashboardIntl();
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState<Message | null>(null);
  const [isPending, startTransition] = useTransition();

  const invite = (e: FormEvent) => {
    e.preventDefault();
    setMessage(null);
    startTransition(async () => {
      const result = await inviteUserAction(email);
      if (!result.ok) {
        setMessage({ severity: "error", text: errorText("dash.users", result.error) });
        return;
      }
      const { invitation, emailSent, emailMode, emailError } = result.data;
      if (!emailSent) {
        setMessage({
          severity: "warning",
          text: t("dash.users.notSent", { email: invitation.email, error: emailError ?? "unknown" }),
        });
      } else if (emailMode === "console") {
        setMessage({
          severity: "warning",
          text: t("dash.users.consoleMode", { email: invitation.email }),
        });
      } else {
        setMessage({ severity: "success", text: t("dash.users.sent", { email: invitation.email }) });
      }
      setEmail("");
      router.refresh();
    });
  };

  const revoke = (invitation: AdminInvitation) => {
    if (!window.confirm(t("dash.users.confirmRevoke", { email: invitation.email }))) return;
    startTransition(async () => {
      const result = await revokeInvitationAction(invitation.id);
      if (!result.ok) setMessage({ severity: "error", text: t("dash.users.revokeFailed", { code: result.error }) });
      router.refresh();
    });
  };

  return (
    <Stack spacing={3}>
      <div>
        <Typography variant="h4" component="h1">
          {t("dash.users.title")}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
          {t("dash.users.intro")}
        </Typography>
      </div>

      <Paper elevation={0} sx={{ p: 3 }}>
        <Typography variant="h6" component="h2" sx={{ mb: 2 }}>
          {t("dash.users.inviteTitle")}
        </Typography>
        <Stack component="form" onSubmit={invite} direction={{ xs: "column", sm: "row" }} spacing={1.5}>
          <TextField
            type="email"
            label={t("dash.users.email")}
            size="small"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            fullWidth
            disabled={isPending}
          />
          <Button
            type="submit"
            variant="contained"
            startIcon={<PersonAddAlt1OutlinedIcon />}
            disabled={isPending || !email.trim()}
            sx={{ flexShrink: 0 }}
          >
            {t(isPending ? "dash.users.sending" : "dash.users.send")}
          </Button>
        </Stack>
        {message && (
          <Alert severity={message.severity} sx={{ mt: 2 }} onClose={() => setMessage(null)}>
            {message.text}
          </Alert>
        )}
      </Paper>

      <TableContainer component={Paper} elevation={0}>
        <Table size="small" aria-label={t("dash.users.title")}>
          <TableHead>
            <TableRow>
              <TableCell>{t("dash.users.col.user")}</TableCell>
              <TableCell>{t("dash.users.col.role")}</TableCell>
              <TableCell>{t("dash.users.col.status")}</TableCell>
              <TableCell>{t("dash.users.col.lastLogin")}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {users.map((user) => (
              <TableRow key={user.id}>
                <TableCell>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    {user.name ?? "—"}
                    {user.id === currentUserId ? t("dash.users.you") : ""}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {user.email}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Chip
                    size="small"
                    variant="outlined"
                    label={role(user.role)}
                    color={user.role === "sysadmin" ? "primary" : "default"}
                  />
                </TableCell>
                <TableCell>{t(user.status === "active" ? "dash.users.active" : "dash.users.disabled")}</TableCell>
                <TableCell>{date(user.lastLoginAt)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Paper elevation={0} sx={{ p: 3 }}>
        <Typography variant="h6" component="h2" sx={{ mb: 1 }}>
          {t("dash.users.pendingTitle")}
        </Typography>
        {invitations.length === 0 ? (
          <Typography variant="body2" color="text.secondary">
            {t("dash.users.noPending")}
          </Typography>
        ) : (
          <Stack spacing={1}>
            {invitations.map((invitation) => (
              <Stack
                key={invitation.id}
                direction={{ xs: "column", sm: "row" }}
                sx={{ justifyContent: "space-between", alignItems: { sm: "center" }, gap: 1, py: 1 }}
              >
                <div>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    {invitation.email}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {t("dash.users.invitationDates", {
                      sent: date(invitation.createdAt),
                      expires: date(invitation.expiresAt),
                    })}
                  </Typography>
                </div>
                <Button size="small" color="error" onClick={() => revoke(invitation)} disabled={isPending}>
                  {t("dash.users.revoke")}
                </Button>
              </Stack>
            ))}
          </Stack>
        )}
      </Paper>
    </Stack>
  );
}
