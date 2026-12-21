"use client";

import CloseIcon from "@mui/icons-material/Close";
import MenuIcon from "@mui/icons-material/Menu";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Container from "@mui/material/Container";
import Drawer from "@mui/material/Drawer";
import IconButton from "@mui/material/IconButton";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import Link from "next/link";
import { useEffect, useState } from "react";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { PreferenceControls } from "@/components/PreferenceControls";
import { ThemeToggle } from "@/components/ThemeToggle";
import { type LandingContent, STUDIO } from "@/content/landing";

export function LandingNavbar({ nav, quoteLink }: { nav: LandingContent["nav"]; quoteLink: string }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <Box
      component="header"
      sx={{
        position: "sticky",
        top: 0,
        zIndex: 30,
        backgroundColor: scrolled
          ? "color-mix(in srgb, var(--mui-palette-background-default) 86%, transparent)"
          : "transparent",
        backdropFilter: scrolled ? "saturate(140%) blur(12px)" : "none",
        borderBottom: "1px solid",
        borderColor: scrolled ? "divider" : "transparent",
        transition: "background-color 200ms ease, border-color 200ms ease",
      }}
    >
      <Container maxWidth="lg">
        <Stack direction="row" sx={{ height: { xs: 64, md: 72 }, alignItems: "center", justifyContent: "space-between" }}>
          <Link href="/" aria-label={`${STUDIO.name}, ${nav.home}`} style={{ color: "inherit", textDecoration: "none" }}>
            <Typography component="span" sx={{ fontWeight: 600, letterSpacing: "0.02em", fontSize: "1.0625rem" }}>
              veinticuatro
            </Typography>
            <Typography component="span" sx={{ color: "text.secondary", ml: 0.75, fontSize: "1.0625rem" }}>
              studio
            </Typography>
          </Link>

          <Stack
            component="nav"
            aria-label={nav.main}
            direction="row"
            spacing={4}
            sx={{ display: { xs: "none", md: "flex" }, alignItems: "center" }}
          >
            {nav.links.map((link) => (
              <Box
                key={link.href}
                component="a"
                href={link.href}
                sx={{
                  color: "text.secondary",
                  textDecoration: "none",
                  fontSize: "0.875rem",
                  transition: "color 150ms",
                  "&:hover": { color: "text.primary" },
                }}
              >
                {link.label}
              </Box>
            ))}
          </Stack>

          <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
            <Box sx={{ display: { xs: "none", sm: "block" } }}>
              <LanguageSwitcher />
            </Box>
            <ThemeToggle />
            <Button
              component={Link}
              href="/gallery"
              color="inherit"
              size="small"
              sx={{ display: { xs: "none", sm: "inline-flex" }, color: "text.secondary" }}
            >
              {nav.clientAccess}
            </Button>
            <Button
              component="a"
              href={quoteLink}
              target="_blank"
              rel="noopener noreferrer"
              variant="contained"
              size="small"
              sx={{ px: 2.25, borderRadius: 999 }}
            >
              {nav.quote}
            </Button>
            <IconButton
              aria-label={nav.openMenu}
              onClick={() => setOpen(true)}
              sx={{ display: { xs: "inline-flex", md: "none" } }}
            >
              <MenuIcon />
            </IconButton>
          </Stack>
        </Stack>
      </Container>

      <Drawer anchor="right" open={open} onClose={() => setOpen(false)} slotProps={{ paper: { sx: { width: "min(84vw, 340px)", p: 3 } } }}>
        <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "center", mb: 4 }}>
          <Typography sx={{ fontWeight: 600 }}>{STUDIO.name}</Typography>
          <IconButton aria-label={nav.closeMenu} onClick={() => setOpen(false)}>
            <CloseIcon />
          </IconButton>
        </Stack>
        <Stack component="nav" aria-label={nav.mobile} spacing={2.5}>
          {nav.links.map((link) => (
            <Box
              key={link.href}
              component="a"
              href={link.href}
              onClick={() => setOpen(false)}
              sx={{ color: "text.primary", textDecoration: "none", fontSize: "1.375rem" }}
            >
              {link.label}
            </Box>
          ))}
          <Box component={Link} href="/gallery" onClick={() => setOpen(false)} sx={{ color: "text.secondary", textDecoration: "none", fontSize: "1.375rem" }}>
            {nav.clientAccess}
          </Box>
        </Stack>
        <Button
          component="a"
          href={quoteLink}
          target="_blank"
          rel="noopener noreferrer"
          variant="contained"
          size="large"
          sx={{ mt: 5, borderRadius: 999 }}
        >
          {nav.quoteWhatsapp}
        </Button>
        <PreferenceControls sx={{ mt: 4 }} />
      </Drawer>
    </Box>
  );
}
