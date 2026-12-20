"use client";

import AddIcon from "@mui/icons-material/Add";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import LinearProgress from "@mui/material/LinearProgress";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Typography from "@mui/material/Typography";
import Link from "next/link";
import { useState } from "react";
import { EventFormDialog } from "@/components/dashboard/EventFormDialog";
import type { AdminEvent } from "@/lib/admin-api";
import {
  daysUntil,
  formatDate,
  formatStorage,
  STATUS_COLORS,
  STATUS_LABELS,
} from "@/lib/admin-format";

function SummaryCard({ label, value }: { label: string; value: string }) {
  return (
    <Paper elevation={0} sx={{ p: 2.5, flex: 1, minWidth: 150 }}>
      <Typography variant="caption" color="text.secondary">
        {label}
      </Typography>
      <Typography variant="h5" sx={{ mt: 0.5 }}>
        {value}
      </Typography>
    </Paper>
  );
}

export function EventsDashboard({ events }: { events: AdminEvent[] }) {
  const [creating, setCreating] = useState(false);

  const totals = events.reduce(
    (acc, e) => ({
      bytes: acc.bytes + e.totalBytes,
      views: acc.views + e.viewCount,
      downloads: acc.downloads + e.downloadCount,
    }),
    { bytes: 0, views: 0, downloads: 0 },
  );

  return (
    <Stack spacing={3}>
      <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "center" }}>
        <Typography variant="h4" component="h1">
          Eventos
        </Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => setCreating(true)}>
          Nuevo evento
        </Button>
      </Stack>

      <Stack direction="row" sx={{ gap: 2, flexWrap: "wrap" }}>
        <SummaryCard label="Eventos" value={String(events.length)} />
        <SummaryCard label="Consumo en R2" value={formatStorage(totals.bytes)} />
        <SummaryCard label="Visitas" value={totals.views.toLocaleString("es-MX")} />
        <SummaryCard label="Descargas" value={totals.downloads.toLocaleString("es-MX")} />
      </Stack>

      <TableContainer component={Paper} elevation={0}>
        <Table size="small" aria-label="Eventos">
          <TableHead>
            <TableRow>
              <TableCell>Evento</TableCell>
              <TableCell>Estado</TableCell>
              <TableCell sx={{ minWidth: 160 }}>Consumo R2</TableCell>
              <TableCell align="right">Visitas</TableCell>
              <TableCell align="right">Descargas</TableCell>
              <TableCell>Expira</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {events.length === 0 && (
              <TableRow>
                <TableCell colSpan={6}>
                  <Typography variant="body2" color="text.secondary" sx={{ py: 3, textAlign: "center" }}>
                    Aún no hay eventos. Crea uno o registra una galería existente (p. ej. xv-aime).
                  </Typography>
                </TableCell>
              </TableRow>
            )}
            {events.map((event) => {
              const usage = Math.min(100, (event.totalBytes / event.quotaBytes) * 100);
              const days = daysUntil(event.expiresAt);
              return (
                <TableRow key={event.id} hover>
                  <TableCell>
                    <Link href={`/dashboard/events/${event.id}`} style={{ color: "inherit" }}>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {event.title}
                      </Typography>
                    </Link>
                    <Typography variant="caption" color="text.secondary">
                      /{event.slug} · {formatDate(event.eventDate)}
                      {event.layout === "legacy" ? " · legacy" : ""}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Chip
                      size="small"
                      label={STATUS_LABELS[event.effectiveStatus]}
                      color={STATUS_COLORS[event.effectiveStatus]}
                      variant="outlined"
                    />
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">
                      {formatStorage(event.totalBytes)}
                      <Box component="span" sx={{ color: "text.secondary" }}>
                        {" "}/ {formatStorage(event.quotaBytes)}
                      </Box>
                    </Typography>
                    <LinearProgress
                      variant="determinate"
                      value={usage}
                      color={usage > 90 ? "error" : usage > 75 ? "warning" : "primary"}
                      sx={{ mt: 0.5, height: 4, borderRadius: 2 }}
                    />
                  </TableCell>
                  <TableCell align="right">{event.viewCount.toLocaleString("es-MX")}</TableCell>
                  <TableCell align="right">{event.downloadCount.toLocaleString("es-MX")}</TableCell>
                  <TableCell>
                    <Typography variant="body2">{formatDate(event.expiresAt)}</Typography>
                    <Typography
                      variant="caption"
                      color={days <= 14 ? "error" : "text.secondary"}
                    >
                      {days > 0 ? `en ${days} días` : "expirado"}
                    </Typography>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>

      <EventFormDialog open={creating} onClose={() => setCreating(false)} />
    </Stack>
  );
}
