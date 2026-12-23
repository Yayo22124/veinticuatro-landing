"use client";

import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import { type CSSProperties, type ReactNode, useState } from "react";

interface MatColorPickerProps {
  palette: { name: string; hex: string }[];
  label: string;
  hint: string;
  /** The framed preview (and its texts); its mat reads the color from --mat. */
  children: ReactNode;
}

/**
 * María Luisa simulator: the chosen swatch sets --mat on the wrapper, and the
 * mat around the photo (see FRAME_STYLES.mariaLuisa) fades to that color.
 */
export function MatColorPicker({ palette, label, hint, children }: MatColorPickerProps) {
  const [selected, setSelected] = useState(palette[0]!);
  return (
    <Box style={{ "--mat": selected.hex } as CSSProperties}>
      {children}
      <Box sx={{ mt: 2 }}>
        <Typography component="p" sx={{ fontSize: "0.8125rem", fontWeight: 500 }}>
          {label}: <Box component="span" sx={{ fontWeight: 400, color: "text.secondary" }}>{selected.name}</Box>
        </Typography>
        <Box role="group" aria-label={label} sx={{ display: "flex", gap: 1, mt: 1 }}>
          {palette.map((swatch) => {
            const active = swatch.hex === selected.hex;
            return (
              <Box
                key={swatch.hex}
                component="button"
                type="button"
                title={swatch.name}
                aria-label={swatch.name}
                aria-pressed={active}
                onClick={() => setSelected(swatch)}
                sx={{
                  width: 28,
                  height: 28,
                  p: 0,
                  borderRadius: "50%",
                  cursor: "pointer",
                  backgroundColor: swatch.hex,
                  border: "1px solid",
                  borderColor: "divider",
                  outline: "2px solid",
                  outlineColor: active ? "var(--landing-accent)" : "transparent",
                  outlineOffset: 2,
                  transition: "outline-color 0.2s, transform 0.2s",
                  "&:hover": { transform: "scale(1.08)" },
                  "&:focus-visible": { outlineColor: "text.primary" },
                }}
              />
            );
          })}
        </Box>
        <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 1 }}>
          {hint}
        </Typography>
      </Box>
    </Box>
  );
}
