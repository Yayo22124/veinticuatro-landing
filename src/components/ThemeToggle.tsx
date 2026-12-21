"use client";

import DarkModeOutlinedIcon from "@mui/icons-material/DarkModeOutlined";
import LightModeOutlinedIcon from "@mui/icons-material/LightModeOutlined";
import SettingsBrightnessOutlinedIcon from "@mui/icons-material/SettingsBrightnessOutlined";
import IconButton from "@mui/material/IconButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import { useColorScheme } from "@mui/material/styles";
import Tooltip from "@mui/material/Tooltip";
import { useState, useSyncExternalStore, type ReactElement } from "react";
import { useIntl } from "react-intl";
import { OUTLINED_ICON_BUTTON_SX } from "@/theme/styles";

type Mode = "light" | "dark" | "system";

const MODES: { value: Mode; icon: ReactElement }[] = [
  { value: "light", icon: <LightModeOutlinedIcon fontSize="small" /> },
  { value: "dark", icon: <DarkModeOutlinedIcon fontSize="small" /> },
  { value: "system", icon: <SettingsBrightnessOutlinedIcon fontSize="small" /> },
];

const noopSubscribe = () => () => {};

/** Light / dark / system picker. Renders a neutral icon until hydrated so the
 *  server HTML (which can't know the stored mode) matches the first client render. */
export function ThemeToggle() {
  const intl = useIntl();
  const { mode, setMode } = useColorScheme();
  const hydrated = useSyncExternalStore(noopSubscribe, () => true, () => false);
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);

  const current: Mode = hydrated && mode ? mode : "system";
  const label = intl.formatMessage({ id: "theme.label" });
  const icon = MODES.find((m) => m.value === current)?.icon;

  return (
    <>
      <Tooltip title={label}>
        <IconButton
          size="small"
          aria-label={label}
          aria-haspopup="menu"
          onClick={(e) => setAnchor(e.currentTarget)}
          sx={{ ...OUTLINED_ICON_BUTTON_SX, color: "text.secondary", width: 32, height: 32 }}
        >
          {icon}
        </IconButton>
      </Tooltip>
      <Menu
        anchorEl={anchor}
        open={Boolean(anchor)}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
      >
        {MODES.map((m) => (
          <MenuItem
            key={m.value}
            selected={current === m.value}
            onClick={() => {
              setMode(m.value);
              setAnchor(null);
            }}
          >
            <ListItemIcon>{m.icon}</ListItemIcon>
            <ListItemText>{intl.formatMessage({ id: `theme.${m.value}` })}</ListItemText>
          </MenuItem>
        ))}
      </Menu>
    </>
  );
}
