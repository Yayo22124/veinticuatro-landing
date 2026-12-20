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
import { formatDate, ROLE_LABELS } from "@/lib/admin-format";

const ERRORS: Record<string, string> = {
  invalid_email: "Correo inválido.",
  user_exists: "Ya existe un usuario con ese correo.",
  forbidden: "Solo el sysadmin puede invitar usuarios.",
};

type Message = { severity: "success" | "warning" | "error"; text: string };

interface UsersDashboardProps {
  users: AdminUser[];
  invitations: AdminInvitation[];
  currentUserId: string;
}

export function UsersDashboard({ users, invitations, currentUserId }: UsersDashboardProps) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState<Message | null>(null);
  const [isPending, startTransition] = useTransition();

  const invite = (e: FormEvent) => {
    e.preventDefault();
    setMessage(null);
    startTransition(async () => {
      const result = await inviteUserAction(email);
      if (!result.ok) {
        setMessage({ severity: "error", text: ERRORS[result.error] ?? `Error: ${result.error}` });
        return;
      }
      const { invitation, emailSent, emailMode, emailError } = result.data;
      if (!emailSent) {
        setMessage({
          severity: "warning",
          text: `Invitación creada para ${invitation.email}, pero el correo no se envió (${emailError}). Vuelve a invitar para reintentar.`,
        });
      } else if (emailMode === "console") {
        setMessage({
          severity: "warning",
          text: `Invitación creada para ${invitation.email}. Brevo no está configurado: el enlace solo quedó en los logs del Worker.`,
        });
      } else {
        setMessage({ severity: "success", text: `Invitación enviada a ${invitation.email}. Vence en 72 horas.` });
      }
      setEmail("");
      router.refresh();
    });
  };

  const revoke = (invitation: AdminInvitation) => {
    if (!window.confirm(`¿Revocar la invitación de ${invitation.email}?`)) return;
    startTransition(async () => {
      const result = await revokeInvitationAction(invitation.id);
      if (!result.ok) setMessage({ severity: "error", text: `No se pudo revocar: ${result.error}` });
      router.refresh();
    });
  };

  return (
    <Stack spacing={3}>
      <div>
        <Typography variant="h4" component="h1">
          Usuarios
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
          Los admins pueden gestionar eventos y subir archivos. Solo el sysadmin invita usuarios.
        </Typography>
      </div>

      <Paper elevation={0} sx={{ p: 3 }}>
        <Typography variant="h6" component="h2" sx={{ mb: 2 }}>
          Invitar admin
        </Typography>
        <Stack component="form" onSubmit={invite} direction={{ xs: "column", sm: "row" }} spacing={1.5}>
          <TextField
            type="email"
            label="Correo"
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
            {isPending ? "Enviando..." : "Enviar invitación"}
          </Button>
        </Stack>
        {message && (
          <Alert severity={message.severity} sx={{ mt: 2 }} onClose={() => setMessage(null)}>
            {message.text}
          </Alert>
        )}
      </Paper>

      <TableContainer component={Paper} elevation={0}>
        <Table size="small" aria-label="Usuarios">
          <TableHead>
            <TableRow>
              <TableCell>Usuario</TableCell>
              <TableCell>Rol</TableCell>
              <TableCell>Estado</TableCell>
              <TableCell>Último acceso</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {users.map((user) => (
              <TableRow key={user.id}>
                <TableCell>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    {user.name ?? "—"}
                    {user.id === currentUserId ? " (tú)" : ""}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {user.email}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Chip
                    size="small"
                    variant="outlined"
                    label={ROLE_LABELS[user.role]}
                    color={user.role === "sysadmin" ? "primary" : "default"}
                  />
                </TableCell>
                <TableCell>{user.status === "active" ? "Activo" : "Deshabilitado"}</TableCell>
                <TableCell>{formatDate(user.lastLoginAt)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Paper elevation={0} sx={{ p: 3 }}>
        <Typography variant="h6" component="h2" sx={{ mb: 1 }}>
          Invitaciones pendientes
        </Typography>
        {invitations.length === 0 ? (
          <Typography variant="body2" color="text.secondary">
            No hay invitaciones pendientes.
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
                    Enviada {formatDate(invitation.createdAt)} · vence {formatDate(invitation.expiresAt)}
                  </Typography>
                </div>
                <Button size="small" color="error" onClick={() => revoke(invitation)} disabled={isPending}>
                  Revocar
                </Button>
              </Stack>
            ))}
          </Stack>
        )}
      </Paper>
    </Stack>
  );
}
