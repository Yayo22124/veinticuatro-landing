import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import type { Metadata } from "next";
import { AcceptInviteForm } from "@/components/dashboard/AcceptInviteForm";
import { publicApiFetch } from "@/lib/admin-api";
import { PreferenceControls } from "@/components/PreferenceControls";
import { BRAND_OVERLINE_SX, TOP_RIGHT_CONTROL_SX } from "@/theme/styles";

export const metadata: Metadata = {
  title: "Invitación — veinticuatro studio",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

async function lookupInvitation(token: string): Promise<{ email: string } | "invalid" | "unreachable"> {
  if (!token) return "invalid";
  try {
    const res = await publicApiFetch(`/api/auth/invite?token=${encodeURIComponent(token)}`);
    if (!res.ok) return res.status === 404 ? "invalid" : "unreachable";
    const body = (await res.json()) as { email: string };
    return { email: body.email };
  } catch {
    return "unreachable";
  }
}

export default async function InvitePage({ searchParams }: { searchParams: Promise<{ token?: string | string[] }> }) {
  const raw = (await searchParams).token;
  const token = typeof raw === "string" ? raw : "";
  const invitation = await lookupInvitation(token);

  return (
    <Box sx={{ minHeight: "100dvh", display: "flex", alignItems: "center", justifyContent: "center", px: 2, py: 4, position: "relative" }}>
      <Box sx={TOP_RIGHT_CONTROL_SX}>
        <PreferenceControls />
      </Box>
      <Paper elevation={0} sx={{ p: { xs: 4, sm: 5 }, width: "100%", maxWidth: 420 }}>
        <Stack spacing={3}>
          <Box sx={{ textAlign: "center" }}>
            <Typography variant="caption" color="text.secondary" sx={BRAND_OVERLINE_SX}>
              veinticuatro studio
            </Typography>
            <Typography variant="h5" component="h1" sx={{ mt: 0.5 }}>
              Activa tu cuenta
            </Typography>
          </Box>

          {invitation === "invalid" && (
            <>
              <Alert severity="error">
                Este enlace de invitación no es válido, ya se usó o venció. Pide al sysadmin que te envíe uno nuevo.
              </Alert>
              <Button href="/dashboard/login" variant="outlined">
                Ir a iniciar sesión
              </Button>
            </>
          )}
          {invitation === "unreachable" && (
            <Alert severity="warning">No se pudo verificar la invitación en este momento. Intenta de nuevo.</Alert>
          )}
          {typeof invitation === "object" && <AcceptInviteForm token={token} email={invitation.email} />}
        </Stack>
      </Paper>
    </Box>
  );
}
