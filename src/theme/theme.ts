"use client";

import { createTheme } from "@mui/material/styles";

/**
 * Light + dark palettes exposed as CSS variables. The active scheme is a class
 * on <html> (`.light` / `.dark`) set before paint by InitColorSchemeScript, so
 * there is no flash and server HTML stays identical for both modes.
 */
export const theme = createTheme({
  cssVariables: { colorSchemeSelector: "class" },
  colorSchemes: {
    light: {
      palette: {
        background: { default: "#FAFAFA", paper: "#FFFFFF" },
        primary: { main: "#121212", contrastText: "#FFFFFF" },
        secondary: { main: "#525252", contrastText: "#FFFFFF" },
        text: { primary: "#121212", secondary: "#525252" },
        divider: "rgba(18, 18, 18, 0.08)",
      },
    },
    dark: {
      palette: {
        background: { default: "#0E0E0E", paper: "#161616" },
        primary: { main: "#F2F2F2", contrastText: "#121212" },
        secondary: { main: "#A3A3A3", contrastText: "#121212" },
        text: { primary: "#F2F2F2", secondary: "#A3A3A3" },
        divider: "rgba(255, 255, 255, 0.10)",
      },
    },
  },
  shape: { borderRadius: 8 },
  typography: {
    fontFamily: "var(--font-sans), -apple-system, BlinkMacSystemFont, sans-serif",
    h1: { fontWeight: 500, letterSpacing: "-0.02em" },
    h2: { fontWeight: 500, letterSpacing: "-0.015em" },
    h3: { fontWeight: 500, letterSpacing: "-0.01em" },
    button: { textTransform: "none", fontWeight: 500, letterSpacing: "0.01em" },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        html: {
          scrollBehavior: "smooth",
          "@media (prefers-reduced-motion: reduce)": { scrollBehavior: "auto" },
        },
        body: {
          WebkitFontSmoothing: "antialiased",
          MozOsxFontSmoothing: "grayscale",
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: ({ theme }) => ({
          backgroundImage: "none",
          border: `1px solid ${theme.vars?.palette.divider ?? theme.palette.divider}`,
        }),
      },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
    },
  },
});
