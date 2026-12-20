import type { SxProps, Theme } from "@mui/material/styles";

export const BRAND_OVERLINE_SX = {
  letterSpacing: "0.24em",
  display: "block",
  textTransform: "uppercase",
} satisfies SxProps<Theme>;

export const OUTLINED_ICON_BUTTON_SX = {
  border: "1px solid",
  borderColor: "divider",
  borderRadius: 1,
} satisfies SxProps<Theme>;

export const SOCIAL_ICON_BUTTON_SX = {
  color: "text.secondary",
  border: "1px solid",
  borderColor: "divider",
  transition: "color 160ms ease, border-color 160ms ease",
  "&:hover": {
    color: "text.primary",
    borderColor: "text.primary",
  },
} satisfies SxProps<Theme>;

export const LANGUAGE_SWITCHER_SX = {
  "& .MuiToggleButton-root": {
    px: 1.25,
    py: 0.35,
    fontSize: "0.75rem",
    letterSpacing: "0.08em",
    color: "text.secondary",
    borderColor: "divider",
    "&.Mui-selected": {
      color: "text.primary",
      backgroundColor: "action.selected",
      "&:hover": {
        backgroundColor: "action.hover",
      },
    },
  },
} satisfies SxProps<Theme>;

export const TOP_RIGHT_CONTROL_SX = {
  position: "absolute",
  top: 24,
  right: 24,
} satisfies SxProps<Theme>;

/** Light-on-dark icon button used over photos and inside the lightbox. */
export const OVERLAY_ICON_BUTTON_SX = {
  color: "#F5F5F5",
  backgroundColor: "rgba(255, 255, 255, 0.08)",
  "&:hover": { backgroundColor: "rgba(255, 255, 255, 0.16)" },
  "&.Mui-disabled": { opacity: 0.2, color: "#F5F5F5" },
} satisfies SxProps<Theme>;
