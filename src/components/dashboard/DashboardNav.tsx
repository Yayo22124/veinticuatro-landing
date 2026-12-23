"use client";

import AddPhotoAlternateOutlinedIcon from "@mui/icons-material/AddPhotoAlternateOutlined";
import CalendarMonthOutlinedIcon from "@mui/icons-material/CalendarMonthOutlined";
import CloseIcon from "@mui/icons-material/Close";
import MenuIcon from "@mui/icons-material/Menu";
import PeopleOutlineIcon from "@mui/icons-material/PeopleOutlined";
import PhotoLibraryOutlinedIcon from "@mui/icons-material/PhotoLibraryOutlined";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Divider from "@mui/material/Divider";
import Drawer from "@mui/material/Drawer";
import IconButton from "@mui/material/IconButton";
import List from "@mui/material/List";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { type ReactNode, useState } from "react";
import { useIntl } from "react-intl";
import { logoutAction } from "@/app/dashboard/actions";
import type { UserRole } from "@/lib/admin-api";
import { SIDEBAR_WIDTH } from "@/components/dashboard/layout";
import { PreferenceControls } from "@/components/PreferenceControls";
import { BRAND_OVERLINE_SX } from "@/theme/styles";

interface NavItem {
  href: string;
  labelId: string;
  icon: ReactNode;
  roles?: UserRole[];
}

const NAV_ITEMS: NavItem[] = [
  { href: "/dashboard", labelId: "dash.nav.events", icon: <PhotoLibraryOutlinedIcon /> },
  { href: "/dashboard/users", labelId: "dash.nav.users", icon: <PeopleOutlineIcon />, roles: ["sysadmin"] },
  { href: "/dashboard/calendar", labelId: "dash.nav.calendar", icon: <CalendarMonthOutlinedIcon /> },
  { href: "/dashboard/landing", labelId: "dash.nav.landing", icon: <AddPhotoAlternateOutlinedIcon /> },
];

function isActive(pathname: string, href: string): boolean {
  if (href === "/dashboard") {
    return pathname === "/dashboard" || pathname.startsWith("/dashboard/events");
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

interface DashboardNavProps {
  userName: string;
  roleLabel: string;
  role: UserRole;
}

function Brand() {
  const intl = useIntl();
  return (
    <Link href="/dashboard" style={{ color: "inherit", textDecoration: "none" }}>
      <Typography variant="caption" color="text.secondary" sx={BRAND_OVERLINE_SX}>
        veinticuatro studio
      </Typography>
      <Typography variant="subtitle1" sx={{ fontWeight: 600, lineHeight: 1.2 }}>
        {intl.formatMessage({ id: "dash.brand.title" })}
      </Typography>
    </Link>
  );
}

function NavContent({ userName, roleLabel, role, onNavigate }: DashboardNavProps & { onNavigate?: () => void }) {
  const pathname = usePathname();
  const intl = useIntl();
  const items = NAV_ITEMS.filter((item) => !item.roles || item.roles.includes(role));

  return (
    <Stack sx={{ height: "100%" }}>
      <List component="nav" aria-label={intl.formatMessage({ id: "dash.nav.sections" })} sx={{ px: 1.5, py: 2, flex: 1 }}>
        {items.map((item) => {
          const active = isActive(pathname, item.href);
          return (
            <ListItemButton
              key={item.href}
              component={Link}
              href={item.href}
              selected={active}
              aria-current={active ? "page" : undefined}
              onClick={onNavigate}
              sx={{ borderRadius: 1.5, mb: 0.5 }}
            >
              <ListItemIcon sx={{ minWidth: 40 }}>{item.icon}</ListItemIcon>
              <ListItemText primary={intl.formatMessage({ id: item.labelId })} />
            </ListItemButton>
          );
        })}
      </List>
      <Divider />
      <Box sx={{ p: 2 }}>
        <PreferenceControls sx={{ mb: 2 }} />
        <Typography variant="body2" sx={{ fontWeight: 600 }} noWrap>
          {userName}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          {roleLabel}
        </Typography>
        <form action={logoutAction}>
          <Button type="submit" size="small" variant="outlined" color="inherit" fullWidth sx={{ mt: 1.5 }}>
            {intl.formatMessage({ id: "dash.nav.logout" })}
          </Button>
        </form>
      </Box>
    </Stack>
  );
}

/** Desktop: fixed sidebar. Mobile: top bar with a menu drawer. */
export function DashboardNav(props: DashboardNavProps) {
  const [open, setOpen] = useState(false);
  const intl = useIntl();

  return (
    <>
      <Box
        component="aside"
        sx={{
          display: { xs: "none", md: "flex" },
          flexDirection: "column",
          position: "fixed",
          inset: "0 auto 0 0",
          width: SIDEBAR_WIDTH,
          borderRight: "1px solid",
          borderColor: "divider",
          backgroundColor: "background.paper",
        }}
      >
        <Box sx={{ px: 3, pt: 3 }}>
          <Brand />
        </Box>
        <NavContent {...props} />
      </Box>

      <Box
        component="header"
        sx={{
          display: { xs: "flex", md: "none" },
          position: "sticky",
          top: 0,
          zIndex: (theme) => theme.zIndex.appBar,
          alignItems: "center",
          justifyContent: "space-between",
          px: 2,
          py: 1,
          borderBottom: "1px solid",
          borderColor: "divider",
          backgroundColor: "background.paper",
        }}
      >
        <Brand />
        <IconButton aria-label={intl.formatMessage({ id: "dash.nav.openMenu" })} onClick={() => setOpen(true)} edge="end">
          <MenuIcon />
        </IconButton>
      </Box>

      <Drawer
        anchor="right"
        open={open}
        onClose={() => setOpen(false)}
        sx={{ display: { md: "none" } }}
        slotProps={{ paper: { sx: { width: "min(300px, 85vw)" } } }}
      >
        <Stack direction="row" sx={{ alignItems: "center", justifyContent: "space-between", px: 2, py: 1.5 }}>
          <Brand />
          <IconButton aria-label={intl.formatMessage({ id: "dash.nav.closeMenu" })} onClick={() => setOpen(false)}>
            <CloseIcon />
          </IconButton>
        </Stack>
        <Divider />
        <NavContent {...props} onNavigate={() => setOpen(false)} />
      </Drawer>
    </>
  );
}
