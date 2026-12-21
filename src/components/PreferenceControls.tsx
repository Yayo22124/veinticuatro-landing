"use client";

import Stack from "@mui/material/Stack";
import type { SxProps, Theme } from "@mui/material/styles";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { ThemeToggle } from "@/components/ThemeToggle";

/** Language switcher + theme picker, shown together everywhere. */
export function PreferenceControls({ sx }: { sx?: SxProps<Theme> }) {
  return (
    <Stack direction="row" spacing={1} sx={[{ alignItems: "center" }, ...(Array.isArray(sx) ? sx : [sx])]}>
      <LanguageSwitcher />
      <ThemeToggle />
    </Stack>
  );
}
