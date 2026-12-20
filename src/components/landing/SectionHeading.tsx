import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import type { ReactNode } from "react";

export const DISPLAY_FONT = "var(--font-display), Georgia, 'Times New Roman', serif";

export const OVERLINE_SX = {
  display: "block",
  fontSize: "0.6875rem",
  letterSpacing: "0.24em",
  textTransform: "uppercase",
  color: "text.secondary",
} as const;

interface SectionHeadingProps {
  overline: string;
  title: ReactNode;
  intro?: ReactNode;
  align?: "left" | "center";
  invert?: boolean;
}

export function SectionHeading({ overline, title, intro, align = "left", invert = false }: SectionHeadingProps) {
  return (
    <Box sx={{ textAlign: align, maxWidth: align === "center" ? 720 : 640, mx: align === "center" ? "auto" : 0 }}>
      <Typography component="span" sx={{ ...OVERLINE_SX, color: invert ? "rgba(245,245,245,0.6)" : OVERLINE_SX.color }}>
        {overline}
      </Typography>
      <Typography
        component="h2"
        sx={{
          mt: 1.5,
          fontFamily: DISPLAY_FONT,
          fontWeight: 400,
          fontSize: { xs: "2rem", sm: "2.5rem", md: "3rem" },
          lineHeight: 1.08,
          letterSpacing: "-0.015em",
          color: invert ? "#F5F5F5" : "text.primary",
        }}
      >
        {title}
      </Typography>
      {intro && (
        <Typography
          sx={{
            mt: 2,
            fontSize: { xs: "1rem", sm: "1.0625rem" },
            lineHeight: 1.65,
            color: invert ? "rgba(245,245,245,0.72)" : "text.secondary",
          }}
        >
          {intro}
        </Typography>
      )}
    </Box>
  );
}
