"use client";

import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { useActionState, useState } from "react";
import { loginAction, type LoginState } from "@/app/dashboard/actions";
import { isTurnstileConfigured, TurnstileWidget } from "@/components/TurnstileWidget";
import { PreferenceControls } from "@/components/PreferenceControls";
import { BRAND_OVERLINE_SX, TOP_RIGHT_CONTROL_SX } from "@/theme/styles";

const ERRORS: Record<string, string> = {
  missing_fields: "Escribe tu correo y contraseña.",
  invalid_credentials: "Correo o contraseña incorrectos.",
  api_unreachable: "No se pudo contactar la API. Revisa NEXT_PUBLIC_API_URL.",
  api_error: "La API respondió con un error. Intenta de nuevo.",
  bot_check_failed: "No pudimos confirmar que no eres un robot. Recarga la página e intenta de nuevo.",
};

export function AdminLoginForm({ apiConfigured }: { apiConfigured: boolean }) {
  const [state, formAction, isPending] = useActionState<LoginState, FormData>(loginAction, {
    ok: false,
  });
  const [botReady, setBotReady] = useState(() => !isTurnstileConfigured());

  return (
    <Box
      sx={{
        minHeight: "100dvh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        px: 2,
        position: "relative",
      }}
    >
      <Box sx={TOP_RIGHT_CONTROL_SX}>
        <PreferenceControls />
      </Box>
      <Paper elevation={0} sx={{ p: { xs: 4, sm: 5 }, width: "100%", maxWidth: 400 }}>
        <Stack component="form" action={formAction} spacing={3}>
          <Box sx={{ textAlign: "center" }}>
            <LockOutlinedIcon color="action" />
            <Typography variant="caption" color="text.secondary" sx={{ ...BRAND_OVERLINE_SX, mt: 1 }}>
              veinticuatro studio
            </Typography>
            <Typography variant="h5" component="h1" sx={{ mt: 0.5 }}>
              Panel de administración
            </Typography>
          </Box>

          {!apiConfigured && (
            <Alert severity="warning">
              Falta configurar <code>NEXT_PUBLIC_API_URL</code> en este despliegue.
            </Alert>
          )}
          {state.error && <Alert severity="error">{ERRORS[state.error] ?? "Error inesperado."}</Alert>}

          <TextField
            name="email"
            type="email"
            label="Correo"
            autoComplete="email"
            autoFocus
            required
            fullWidth
            disabled={!apiConfigured || isPending}
          />
          <TextField
            name="password"
            type="password"
            label="Contraseña"
            autoComplete="current-password"
            required
            fullWidth
            disabled={!apiConfigured || isPending}
          />
          <TurnstileWidget action="dashboard_login" resetKey={state} onReadyChange={setBotReady} />
          <Button
            type="submit"
            variant="contained"
            size="large"
            disabled={!apiConfigured || isPending || !botReady}
            startIcon={isPending ? <CircularProgress size={16} color="inherit" /> : undefined}
          >
            {isPending ? "Verificando..." : botReady ? "Entrar" : "Verificando conexión segura..."}
          </Button>
        </Stack>
      </Paper>
    </Box>
  );
}
