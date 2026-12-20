import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Container from "@mui/material/Container";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import Link from "next/link";
import type { ReactNode } from "react";
import { logoutAction } from "@/app/dashboard/actions";
import { getCurrentUser } from "@/lib/admin-api";
import { ROLE_LABELS } from "@/lib/admin-format";
import { BRAND_OVERLINE_SX } from "@/theme/styles";

export async function AdminShell({ children }: { children: ReactNode }) {
  const user = await getCurrentUser();
  return (
    <Box sx={{ minHeight: "100dvh", backgroundColor: "background.default" }}>
      <Box
        component="header"
        sx={{ borderBottom: "1px solid", borderColor: "divider", backgroundColor: "background.paper" }}
      >
        <Container maxWidth="lg">
          <Stack direction="row" sx={{ py: 1.5, alignItems: "center", justifyContent: "space-between" }}>
            <Link href="/dashboard" style={{ color: "inherit", textDecoration: "none" }}>
              <Typography variant="caption" color="text.secondary" sx={BRAND_OVERLINE_SX}>
                veinticuatro studio
              </Typography>
              <Typography variant="subtitle1" sx={{ fontWeight: 600, lineHeight: 1.2 }}>
                Admin
              </Typography>
            </Link>
            <Stack direction="row" spacing={2} sx={{ alignItems: "center" }}>
              <Box sx={{ textAlign: "right", display: { xs: "none", sm: "block" } }}>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  {user.name ?? user.email}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {ROLE_LABELS[user.role]}
                </Typography>
              </Box>
              <form action={logoutAction}>
              <Button type="submit" size="small" variant="outlined" color="inherit">
                Cerrar sesión
              </Button>
              </form>
            </Stack>
          </Stack>
        </Container>
      </Box>
      <Container maxWidth="lg" sx={{ py: { xs: 3, sm: 5 } }}>
        {children}
      </Container>
    </Box>
  );
}
