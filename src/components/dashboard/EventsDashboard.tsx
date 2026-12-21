"use client";

import AddIcon from "@mui/icons-material/Add";
import Alert from "@mui/material/Alert";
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
import { formatStorage, LIFECYCLE_COLORS } from "@/lib/admin-format";
import { useDashboardIntl } from "@/lib/use-dashboard-intl";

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
  const { t, date, number, lifecycle, daysLeft } = useDashboardIntl();

  const totals = events.reduce(
    (acc, e) => ({
      bytes: acc.bytes + e.totalBytes,
      views: acc.views + e.viewCount,
      downloads: acc.downloads + e.downloadCount,
    }),
    { bytes: 0, views: 0, downloads: 0 },
  );
  const expiring = events.filter((e) => e.lifecycle === "expiring").length;
  const pendingDelete = events.filter((e) => e.lifecycle === "expired_pending_delete").length;

  return (
    <Stack spacing={3}>
      <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "center", gap: 2, flexWrap: "wrap" }}>
        <Typography variant="h4" component="h1">
          {t("dash.events.title")}
        </Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => setCreating(true)}>
          {t("dash.events.new")}
        </Button>
      </Stack>

      <Stack direction="row" sx={{ gap: 2, flexWrap: "wrap" }}>
        <SummaryCard label={t("dash.events.summary.count")} value={number(events.length)} />
        <SummaryCard label={t("dash.events.summary.storage")} value={formatStorage(totals.bytes)} />
        <SummaryCard label={t("dash.events.summary.views")} value={number(totals.views)} />
        <SummaryCard label={t("dash.events.summary.downloads")} value={number(totals.downloads)} />
      </Stack>

      {pendingDelete > 0 && (
        <Alert severity="error">{t("dash.events.pendingDelete", { count: pendingDelete })}</Alert>
      )}
      {expiring > 0 && (
        <Alert severity="warning">{t("dash.events.expiring", { count: expiring })}</Alert>
      )}

      <TableContainer component={Paper} elevation={0}>
        <Table size="small" aria-label={t("dash.events.title")}>
          <TableHead>
            <TableRow>
              <TableCell>{t("dash.events.col.event")}</TableCell>
              <TableCell>{t("dash.events.col.client")}</TableCell>
              <TableCell>{t("dash.events.col.status")}</TableCell>
              <TableCell sx={{ minWidth: 160 }}>{t("dash.events.col.storage")}</TableCell>
              <TableCell align="right">{t("dash.events.col.views")}</TableCell>
              <TableCell align="right">{t("dash.events.col.downloads")}</TableCell>
              <TableCell>{t("dash.events.col.expires")}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {events.length === 0 && (
              <TableRow>
                <TableCell colSpan={7}>
                  <Typography variant="body2" color="text.secondary" sx={{ py: 3, textAlign: "center" }}>
                    {t("dash.events.empty")}
                  </Typography>
                </TableCell>
              </TableRow>
            )}
            {events.map((event) => {
              const usage = Math.min(100, (event.totalBytes / event.quotaBytes) * 100);
              const days = event.daysLeft;
              return (
                <TableRow key={event.id} hover>
                  <TableCell>
                    <Link href={`/dashboard/events/${event.id}`} style={{ color: "inherit" }}>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {event.title}
                      </Typography>
                    </Link>
                    <Typography variant="caption" color="text.secondary">
                      /{event.slug} · {date(event.eventDate)}
                      {event.layout === "legacy" ? " · legacy" : ""}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">{event.clientName ?? "—"}</Typography>
                    <Typography variant="caption" color="text.secondary">
                      {event.clientEmail ?? t("dash.common.noEmail")}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Chip
                      size="small"
                      label={lifecycle(event.lifecycle)}
                      color={LIFECYCLE_COLORS[event.lifecycle]}
                      variant={event.lifecycle === "expired_pending_delete" ? "filled" : "outlined"}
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
                  <TableCell align="right">{number(event.viewCount)}</TableCell>
                  <TableCell align="right">{number(event.downloadCount)}</TableCell>
                  <TableCell>
                    <Typography variant="body2">{date(event.expiresAt)}</Typography>
                    <Typography
                      variant="caption"
                      color={days <= 7 ? "error" : "text.secondary"}
                    >
                      {daysLeft(days)}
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
