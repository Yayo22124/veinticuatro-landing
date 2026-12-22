import Box from "@mui/material/Box";
import type { SxProps, Theme } from "@mui/material/styles";
import type { PlaceholderSpec, PlaceholderTone } from "@/content/landing";

const TONES: Record<PlaceholderTone, { bg: string; fg: string; frame: string }> = {
  sand: { bg: "linear-gradient(140deg, #EFE8DE 0%, #DCD1C2 55%, #CDBFAE 100%)", fg: "#5A4E40", frame: "rgba(255,255,255,0.55)" },
  stone: { bg: "linear-gradient(140deg, #ECECE9 0%, #D5D5D0 55%, #C2C2BC 100%)", fg: "#4A4A46", frame: "rgba(255,255,255,0.55)" },
  sage: { bg: "linear-gradient(140deg, #E6EAE1 0%, #CDD5C5 55%, #B9C3AF 100%)", fg: "#44503C", frame: "rgba(255,255,255,0.55)" },
  dusk: { bg: "linear-gradient(140deg, #ECE6EA 0%, #D6CCD3 55%, #C3B6BF 100%)", fg: "#54464F", frame: "rgba(255,255,255,0.55)" },
  ink: { bg: "linear-gradient(140deg, #34322F 0%, #1F1E1C 60%, #121212 100%)", fg: "#D9D4CC", frame: "rgba(255,255,255,0.16)" },
};

export const RATIOS: Record<PlaceholderSpec["ratio"], string> = {
  "3:2": "3 / 2",
  "2:3": "2 / 3",
  "4:5": "4 / 5",
  "16:9": "16 / 9",
  "2:1": "2 / 1",
  "1:1": "1 / 1",
  "9:16": "9 / 16",
};

interface PhotoPlaceholderProps extends PlaceholderSpec {
  sx?: SxProps<Theme>;
  /** Hide the ratio tag (e.g. for very small frames). */
  compact?: boolean;
}

/**
 * Editorial stand-in for a real photo: keeps the final aspect ratio so the
 * layout does not shift when real images replace it.
 */
export function PhotoPlaceholder({ label, ratio, tone, sx, compact = false }: PhotoPlaceholderProps) {
  const palette = TONES[tone];
  return (
    <Box
      role="img"
      aria-label={`Espacio para imagen: ${label}`}
      sx={[
        {
          position: "relative",
          aspectRatio: RATIOS[ratio],
          width: "100%",
          overflow: "hidden",
          borderRadius: 1,
          background: palette.bg,
          color: palette.fg,
          "&::before": {
            // soft light leak
            content: '""',
            position: "absolute",
            inset: 0,
            background: "radial-gradient(120% 80% at 20% 10%, rgba(255,255,255,0.45) 0%, rgba(255,255,255,0) 60%)",
          },
          "&::after": {
            // inner passe-partout line
            content: '""',
            position: "absolute",
            inset: { xs: 8, sm: 12 },
            border: `1px solid ${palette.frame}`,
            borderRadius: 0.5,
            pointerEvents: "none",
          },
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    >
      {!compact && (
        <Box
          component="span"
          sx={{
            position: "absolute",
            top: { xs: 14, sm: 20 },
            right: { xs: 14, sm: 20 },
            fontSize: "0.625rem",
            letterSpacing: "0.18em",
            textTransform: "uppercase",
            opacity: 0.7,
          }}
        >
          {ratio}
        </Box>
      )}
      <Box
        component="span"
        sx={{
          position: "absolute",
          left: { xs: 14, sm: 20 },
          right: { xs: 14, sm: 20 },
          bottom: { xs: 12, sm: 18 },
          // Tiny frames (prints scale, gallery mock) only show the label from sm up.
          display: compact ? { xs: "none", sm: "block" } : "block",
          fontSize: { xs: "0.6875rem", sm: "0.75rem" },
          letterSpacing: "0.06em",
          lineHeight: 1.3,
          opacity: 0.85,
        }}
      >
        {label}
      </Box>
    </Box>
  );
}
