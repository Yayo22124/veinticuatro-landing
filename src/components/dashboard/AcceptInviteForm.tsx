"use client";

import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import { useActionState } from "react";
import { acceptInviteAction, type AcceptInviteState } from "@/app/dashboard/actions";

const ERRORS: Record<string, string> = {
  invalid_name: "Escribe tu nombre.",
  weak_password: "La contraseña debe tener al menos 10 caracteres.",
  password_mismatch: "Las contraseñas no coinciden.",
  invalid_or_expired_invitation: "La invitación ya se usó o venció. Pide una nueva.",
  user_exists: "Ya existe una cuenta con este correo. Inicia sesión.",
  api_unreachable: "No se pudo contactar la API. Intenta de nuevo.",
  api_error: "La API respondió con un error. Intenta de nuevo.",
};

export function AcceptInviteForm({ token, email }: { token: string; email: string }) {
  const [state, formAction, isPending] = useActionState<AcceptInviteState, FormData>(acceptInviteAction, {
    ok: false,
  });

  return (
    <Stack component="form" action={formAction} spacing={2.5}>
      {state.error && <Alert severity="error">{ERRORS[state.error] ?? "Error inesperado."}</Alert>}
      <input type="hidden" name="token" value={token} />
      {/* Lets password managers save the credential under the right account. */}
      <input type="hidden" name="username" autoComplete="username" value={email} readOnly />
      <TextField label="Correo" value={email} disabled fullWidth />
      <TextField name="name" label="Tu nombre" autoComplete="name" required fullWidth autoFocus disabled={isPending} />
      <TextField
        name="password"
        type="password"
        label="Contraseña"
        autoComplete="new-password"
        helperText="Mínimo 10 caracteres."
        required
        fullWidth
        disabled={isPending}
        slotProps={{ htmlInput: { minLength: 10 } }}
      />
      <TextField
        name="confirm"
        type="password"
        label="Confirmar contraseña"
        autoComplete="new-password"
        required
        fullWidth
        disabled={isPending}
      />
      <Button
        type="submit"
        variant="contained"
        size="large"
        disabled={isPending}
        startIcon={isPending ? <CircularProgress size={16} color="inherit" /> : undefined}
      >
        {isPending ? "Creando cuenta..." : "Crear cuenta"}
      </Button>
    </Stack>
  );
}
