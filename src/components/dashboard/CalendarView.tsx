"use client";

import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import ButtonBase from "@mui/material/ButtonBase";
import Chip from "@mui/material/Chip";
import IconButton from "@mui/material/IconButton";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import ToggleButton from "@mui/material/ToggleButton";
import ToggleButtonGroup from "@mui/material/ToggleButtonGroup";
import Typography from "@mui/material/Typography";
import { useMemo, useState } from "react";
import {
  buildMockCalendar,
  CALENDAR_KIND_COLORS,
  CALENDAR_KIND_LABELS,
  type CalendarItem,
} from "@/content/calendar-mock";

type View = "month" | "week";

const WEEKDAYS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
const monthFormatter = new Intl.DateTimeFormat("es-MX", { month: "long", year: "numeric" });
const dayFormatter = new Intl.DateTimeFormat("es-MX", { weekday: "long", day: "numeric", month: "long" });

function toIso(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function addDays(date: Date, days: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

/** Monday of the week containing `date`. */
function startOfWeek(date: Date): Date {
  return addDays(date, -((date.getDay() + 6) % 7));
}

function monthGrid(anchor: Date): Date[] {
  const first = startOfWeek(new Date(anchor.getFullYear(), anchor.getMonth(), 1));
  return Array.from({ length: 42 }, (_, i) => addDays(first, i));
}

/**
 * "Today" in the studio's time zone, so the server render (UTC on Vercel) and
 * the browser agree and hydration does not mismatch around midnight.
 */
function studioToday(): Date {
  const [y, m, d] = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Mexico_City" })
    .format(new Date())
    .split("-")
    .map(Number);
  return new Date(y!, m! - 1, d!);
}

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function ItemChip({ item }: { item: CalendarItem }) {
  return (
    <Box
      sx={{
        px: 0.75,
        py: 0.25,
        borderRadius: 1,
        borderLeft: "3px solid",
        borderColor: `${CALENDAR_KIND_COLORS[item.kind]}.main`,
        backgroundColor: "action.hover",
        overflow: "hidden",
      }}
    >
      <Typography variant="caption" noWrap component="div" sx={{ lineHeight: 1.4 }}>
        <strong>{item.time}</strong> {item.title}
      </Typography>
    </Box>
  );
}

function AgendaItem({ item }: { item: CalendarItem }) {
  return (
    <Stack direction="row" spacing={1.5} sx={{ py: 1, alignItems: "flex-start" }}>
      <Typography variant="body2" sx={{ fontWeight: 600, minWidth: 44 }}>
        {item.time}
      </Typography>
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography variant="body2" sx={{ fontWeight: 600 }}>
          {item.title}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          {item.location}
        </Typography>
      </Box>
      <Chip
        size="small"
        variant="outlined"
        label={CALENDAR_KIND_LABELS[item.kind]}
        color={CALENDAR_KIND_COLORS[item.kind]}
      />
    </Stack>
  );
}

export function CalendarView() {
  const today = useMemo(() => studioToday(), []);
  const todayIso = toIso(today);
  const items = useMemo(() => buildMockCalendar(today), [today]);
  const byDate = useMemo(() => {
    const map = new Map<string, CalendarItem[]>();
    for (const item of items) map.set(item.date, [...(map.get(item.date) ?? []), item]);
    return map;
  }, [items]);

  const [view, setView] = useState<View>("month");
  const [anchor, setAnchor] = useState(today);
  const [selected, setSelected] = useState(todayIso);

  const weekStart = startOfWeek(anchor);
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
  const title =
    view === "month"
      ? capitalize(monthFormatter.format(anchor))
      : `${weekStart.getDate()} – ${dayFormatter.format(addDays(weekStart, 6)).replace(/^\S+ /, "")}`;

  const move = (direction: -1 | 1) =>
    setAnchor((d) =>
      view === "month" ? new Date(d.getFullYear(), d.getMonth() + direction, 1) : addDays(d, 7 * direction),
    );

  const selectedDate = new Date(`${selected}T12:00:00`);
  const selectedItems = byDate.get(selected) ?? [];

  return (
    <Stack spacing={3}>
      <Stack direction="row" sx={{ alignItems: "center", gap: 1.5, flexWrap: "wrap" }}>
        <Typography variant="h4" component="h1">
          Calendario
        </Typography>
        <Chip size="small" label="Datos de ejemplo" color="warning" variant="outlined" />
      </Stack>
      <Alert severity="info">
        Vista previa del calendario con datos de ejemplo. Todavía no está conectado a eventos ni reservas reales.
      </Alert>

      <Stack
        direction={{ xs: "column", sm: "row" }}
        sx={{ justifyContent: "space-between", alignItems: { sm: "center" }, gap: 1.5 }}
      >
        <Stack direction="row" sx={{ alignItems: "center", gap: 0.5 }}>
          <IconButton aria-label="Anterior" onClick={() => move(-1)}>
            <ChevronLeftIcon />
          </IconButton>
          <IconButton aria-label="Siguiente" onClick={() => move(1)}>
            <ChevronRightIcon />
          </IconButton>
          <Typography variant="h6" component="h2" sx={{ ml: 1 }}>
            {title}
          </Typography>
        </Stack>
        <Stack direction="row" sx={{ gap: 1 }}>
          <Button
            variant="outlined"
            color="inherit"
            size="small"
            onClick={() => {
              setAnchor(today);
              setSelected(todayIso);
            }}
          >
            Hoy
          </Button>
          <ToggleButtonGroup
            size="small"
            exclusive
            value={view}
            onChange={(_, value: View | null) => value && setView(value)}
            aria-label="Vista"
          >
            <ToggleButton value="month">Mes</ToggleButton>
            <ToggleButton value="week">Semana</ToggleButton>
          </ToggleButtonGroup>
        </Stack>
      </Stack>

      <Stack direction={{ xs: "column", lg: "row" }} sx={{ gap: 3, alignItems: "flex-start" }}>
        <Paper elevation={0} sx={{ flex: 1, width: "100%", overflow: "hidden" }}>
          <Box sx={{ display: "grid", gridTemplateColumns: "repeat(7, minmax(0, 1fr))" }}>
            {WEEKDAYS.map((day) => (
              <Typography
                key={day}
                variant="caption"
                color="text.secondary"
                sx={{ textAlign: "center", py: 1, borderBottom: "1px solid", borderColor: "divider" }}
              >
                {day}
              </Typography>
            ))}
            {(view === "month" ? monthGrid(anchor) : weekDays).map((date) => {
              const iso = toIso(date);
              const dayItems = byDate.get(iso) ?? [];
              const outside = view === "month" && date.getMonth() !== anchor.getMonth();
              const isSelected = iso === selected;
              const visible = view === "month" ? 2 : dayItems.length;
              return (
                <ButtonBase
                  key={iso}
                  onClick={() => setSelected(iso)}
                  aria-pressed={isSelected}
                  aria-label={`${dayFormatter.format(date)}, ${dayItems.length} pendientes`}
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "stretch",
                    justifyContent: "flex-start",
                    textAlign: "left",
                    gap: 0.5,
                    p: { xs: 0.5, sm: 1 },
                    minHeight: view === "month" ? { xs: 56, sm: 104 } : { xs: 96, sm: 280 },
                    borderRight: "1px solid",
                    borderBottom: "1px solid",
                    borderColor: "divider",
                    opacity: outside ? 0.45 : 1,
                    backgroundColor: isSelected ? "action.selected" : "transparent",
                    "&:nth-of-type(7n + 7)": { borderRight: 0 },
                  }}
                >
                  <Typography
                    variant="caption"
                    sx={{
                      fontWeight: 600,
                      width: 24,
                      height: 24,
                      lineHeight: "24px",
                      textAlign: "center",
                      borderRadius: "50%",
                      ...(iso === todayIso && { backgroundColor: "primary.main", color: "primary.contrastText" }),
                    }}
                  >
                    {date.getDate()}
                  </Typography>
                  {/* Compact dots on phones, labeled items from sm up. */}
                  <Stack direction="row" sx={{ gap: 0.5, flexWrap: "wrap", display: { xs: "flex", sm: "none" } }}>
                    {dayItems.map((item) => (
                      <Box
                        key={item.id}
                        sx={{
                          width: 6,
                          height: 6,
                          borderRadius: "50%",
                          backgroundColor: `${CALENDAR_KIND_COLORS[item.kind]}.main`,
                        }}
                      />
                    ))}
                  </Stack>
                  <Stack spacing={0.5} sx={{ display: { xs: "none", sm: "flex" }, minWidth: 0 }}>
                    {dayItems.slice(0, visible).map((item) => (
                      <ItemChip key={item.id} item={item} />
                    ))}
                    {dayItems.length > visible && (
                      <Typography variant="caption" color="text.secondary">
                        +{dayItems.length - visible} más
                      </Typography>
                    )}
                  </Stack>
                </ButtonBase>
              );
            })}
          </Box>
        </Paper>

        <Paper elevation={0} sx={{ p: 2.5, width: { xs: "100%", lg: 320 }, flexShrink: 0 }}>
          <Typography variant="subtitle1" component="h2" sx={{ fontWeight: 600 }}>
            {capitalize(dayFormatter.format(selectedDate))}
          </Typography>
          {selectedItems.length === 0 ? (
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              Sin pendientes este día.
            </Typography>
          ) : (
            selectedItems.map((item) => <AgendaItem key={item.id} item={item} />)
          )}
          <Stack direction="row" sx={{ gap: 1, mt: 2, flexWrap: "wrap" }}>
            {(Object.keys(CALENDAR_KIND_LABELS) as CalendarItem["kind"][]).map((kind) => (
              <Stack key={kind} direction="row" sx={{ alignItems: "center", gap: 0.5 }}>
                <Box sx={{ width: 8, height: 8, borderRadius: "50%", backgroundColor: `${CALENDAR_KIND_COLORS[kind]}.main` }} />
                <Typography variant="caption" color="text.secondary">
                  {CALENDAR_KIND_LABELS[kind]}
                </Typography>
              </Stack>
            ))}
          </Stack>
        </Paper>
      </Stack>
    </Stack>
  );
}
