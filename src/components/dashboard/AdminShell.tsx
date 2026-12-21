import Box from "@mui/material/Box";
import Container from "@mui/material/Container";
import type { ReactNode } from "react";
import { DashboardNav } from "@/components/dashboard/DashboardNav";
import { SIDEBAR_WIDTH } from "@/components/dashboard/layout";
import { getCurrentUser } from "@/lib/admin-api";
import { getServerIntl } from "@/i18n/server";

export async function AdminShell({ children }: { children: ReactNode }) {
  const [user, intl] = await Promise.all([getCurrentUser(), getServerIntl()]);
  return (
    <Box sx={{ minHeight: "100dvh", backgroundColor: "background.default" }}>
      <DashboardNav userName={user.name ?? user.email} roleLabel={intl.formatMessage({ id: `dash.role.${user.role}` })} role={user.role} />
      <Box component="main" sx={{ ml: { md: `${SIDEBAR_WIDTH}px` } }}>
        <Container maxWidth="lg" sx={{ py: { xs: 3, sm: 5 } }}>
          {children}
        </Container>
      </Box>
    </Box>
  );
}
