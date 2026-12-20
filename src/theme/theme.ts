"use client";

import { createTheme } from "@mui/material/styles";

export const theme = createTheme({
  palette: {
    mode: "light",
    background: { default: "#FAFAFA", paper: "#FFFFFF" },
    primary: { main: "#121212", contrastText: "#FFFFFF" },
    secondary: { main: "#525252", contrastText: "#FFFFFF" },
    text: { primary: "#121212", secondary: "#525252" },
    divider: "rgba(18, 18, 18, 0.08)",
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
          border: `1px solid ${theme.palette.divider}`,
        }),
      },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
    },
  },
});
