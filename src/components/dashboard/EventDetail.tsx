"use client";

import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutlined";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Checkbox from "@mui/material/Checkbox";
import Chip from "@mui/material/Chip";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogContentText from "@mui/material/DialogContentText";
import DialogTitle from "@mui/material/DialogTitle";
import FormControlLabel from "@mui/material/FormControlLabel";
import IconButton from "@mui/material/IconButton";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Tab from "@mui/material/Tab";
import Tabs from "@mui/material/Tabs";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import TextField from "@mui/material/TextField";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState, useTransition } from "react";
import {
  deleteAssetAction,
  deleteEventAction,
  reconcileEventAction,
  updateEventAction,
  type ReconcileReport,
} from "@/app/dashboard/actions";
import { BatchUploader } from "@/components/dashboard/BatchUploader";
import { MetadataCleaner } from "@/components/dashboard/MetadataCleaner";
import { EventFormDialog } from "@/components/dashboard/EventFormDialog";
import { EventDocuments, type EventDocumentsData } from "@/components/dashboard/documents/EventDocuments";
import { PhotoManager } from "@/components/dashboard/PhotoManager";
import type { AdminAsset, AdminEvent, UserRole } from "@/lib/admin-api";
import { formatStorage, LIFECYCLE_COLORS } from "@/lib/admin-format";
import { useDashboardIntl } from "@/lib/use-dashboard-intl";

function Stat({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <Paper elevation={0} sx={{ p: 2, flex: 1, minWidth: 150 }}>
      <Typography variant="caption" color="text.secondary">
        {label}
      </Typography>
      <Typography variant="h6">{value}</Typography>
      {hint && (
        <Typography variant="caption" color="text.secondary">
          {hint}
        </Typography>
      )}
    </Paper>
  );
}

interface EventDetailProps {
  event: AdminEvent;
  assets: AdminAsset[];
  role: UserRole;
  documents: EventDocumentsData | null;
  documentsError: string | null;
}

export function EventDetail({ event, assets, role, documents, documentsError }: EventDetailProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const tab = searchParams.get("tab") === "docs" ? "docs" : "gallery";
  const selectTab = (next: "gallery" | "docs") =>
    router.replace(next === "docs" ? `${pathname}?tab=docs` : pathname, { scroll: false });
  const { intl, t, error: errorText, date, number, lifecycle, extension, daysLeft } = useDashboardIntl();
  const [editing, setEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleteText, setDeleteText] = useState("");
  const [purgeLegacy, setPurgeLegacy] = useState(false);
  const [purgeAcknowledged, setPurgeAcknowledged] = useState(false);
  const [report, setReport] = useState<ReconcileReport | null>(null);
  const [message, setMessage] = useState<{ severity: "error" | "success"; text: string } | null>(null);
  const [isPending, startTransition] = useTransition();

  const isLegacy = event.layout === "legacy";
  const days = event.daysLeft;
  const photos = assets.filter((a) => a.kind === "photo");
  const otherFiles = assets.filter((a) => a.kind !== "photo");
  const canPurgeLegacy = isLegacy && role === "sysadmin";
  const deleteReady = deleteText === event.slug && (!purgeLegacy || purgeAcknowledged);

  const closeDelete = () => {
    setConfirmDelete(false);
    setDeleteText("");
    setPurgeLegacy(false);
    setPurgeAcknowledged(false);
  };

  const reconcile = (apply: boolean) =>
    startTransition(async () => {
      const result = await reconcileEventAction(event.id, apply);
      if (!result.ok) {
        setMessage({ severity: "error", text: t("dash.event.reconcile.failed", { code: result.error }) });
        return;
      }
      setReport(result.data);
      if (apply) {
        setMessage({ severity: "success", text: t("dash.event.reconcile.imported", { count: number(result.data.imported) }) });
        router.refresh();
      }
    });

  const removeAsset = (asset: AdminAsset) => {
    if (!window.confirm(t("dash.event.files.confirmDelete", { name: asset.fileName }))) return;
    startTransition(async () => {
      const result = await deleteAssetAction(event.id, asset.id);
      if (!result.ok) setMessage({ severity: "error", text: t("dash.event.files.deleteFailed", { code: result.error }) });
      router.refresh();
    });
  };

  const publish = () =>
    startTransition(async () => {
      const result = await updateEventAction(event.id, { status: "active" });
      if (!result.ok) {
        setMessage({ severity: "error", text: t("dash.event.publishFailed", { code: result.error }) });
        return;
      }
      setMessage({ severity: "success", text: t("dash.event.published") });
      router.refresh();
    });

  const removeEvent = () =>
    startTransition(async () => {
      const result = await deleteEventAction(event.id, {
        confirmSlug: deleteText,
        purgeLegacyStorage: canPurgeLegacy && purgeLegacy,
      });
      if (result && !result.ok) {
        closeDelete();
        setMessage({ severity: "error", text: errorText("dash.event.delete", result.error, "dash.event.delete.failed") });
      }
    });

  return (
    <Stack spacing={3}>
      <div>
        <Button component={Link} href="/dashboard" startIcon={<ArrowBackIcon />} size="small" color="inherit">
          {t("dash.event.back")}
        </Button>
        <Stack direction="row" sx={{ mt: 1, gap: 2, alignItems: "center", justifyContent: "space-between", flexWrap: "wrap" }}>
          <div>
            <Typography variant="h4" component="h1">
              {event.title}
            </Typography>
            <Stack direction="row" spacing={1} sx={{ mt: 1, alignItems: "center" }}>
              <Chip
                size="small"
                variant="outlined"
                label={lifecycle(event.lifecycle)}
                color={LIFECYCLE_COLORS[event.lifecycle]}
              />
              {isLegacy && <Chip size="small" label="legacy" variant="outlined" />}
              <Typography variant="body2" color="text.secondary">
                {date(event.eventDate)} · {event.storagePrefix}
              </Typography>
            </Stack>
          </div>
          <Stack direction="row" sx={{ gap: 1, flexWrap: "wrap" }}>
            <Button
              component="a"
              href={`/gallery/${event.slug}`}
              target="_blank"
              rel="noopener"
              endIcon={<OpenInNewIcon fontSize="small" />}
              color="inherit"
            >
              {t("dash.event.viewGallery")}
            </Button>
            <Button variant="outlined" onClick={() => setEditing(true)}>
              {t("dash.event.edit")}
            </Button>
          </Stack>
        </Stack>
      </div>

      {message && (
        <Alert severity={message.severity} onClose={() => setMessage(null)}>
          {message.text}
        </Alert>
      )}
      {event.status === "draft" && (
        <Alert
          severity="warning"
          action={
            <Button color="inherit" size="small" onClick={publish} disabled={isPending || !event.hasPin}>
              {t("dash.event.publish")}
            </Button>
          }
        >
          {t("dash.event.draftNotice")}
          {!event.hasPin && t("dash.event.draftNeedsPin")}
        </Alert>
      )}
      {event.lifecycle === "expired_pending_delete" && (
        <Alert severity="error">
          {t("dash.event.expiredNotice", { date: date(event.expiresAt) })}
        </Alert>
      )}
      {event.lifecycle === "expiring" && (
        <Alert severity="warning">
          {t("dash.event.expiringNotice", { when: daysLeft(days) })}{" "}
          {event.clientEmail
            ? t("dash.event.clientNotified", { email: event.clientEmail })
            : t("dash.event.addClientEmail")}
        </Alert>
      )}
      {isLegacy && (
        <Alert severity="info">
          {intl.formatMessage(
            { id: "dash.event.legacyNotice" },
            {
              prefix: <code key="prefix">{event.storagePrefix}</code>,
              pins: <code key="pins">GALLERY_PINS</code>,
            },
          )}
        </Alert>
      )}
      {!event.hasPin && !isLegacy && (
        <Alert severity="warning">{t("dash.event.noPinNotice")}</Alert>
      )}

      <Stack direction="row" sx={{ gap: 2, flexWrap: "wrap" }}>
        <Stat
          label={t("dash.event.stat.storage")}
          value={formatStorage(event.totalBytes)}
          hint={t("dash.event.stat.storageOf", { total: formatStorage(event.quotaBytes) })}
        />
        <Stat label={t("dash.event.stat.views")} value={number(event.viewCount)} hint={t("dash.event.stat.viewsHint")} />
        <Stat label={t("dash.event.stat.downloads")} value={number(event.downloadCount)} />
        <Stat
          label={t("dash.event.stat.client")}
          value={event.clientName ?? "—"}
          hint={[event.clientEmail, event.clientPhone].filter(Boolean).join(" · ") || t("dash.event.stat.noEmail")}
        />
        <Stat
          label={t("dash.event.stat.expires")}
          value={date(event.expiresAt)}
          hint={`${daysLeft(days)} · ${extension(event.extensionMonths)}`}
        />
      </Stack>

      <Tabs
        value={tab}
        onChange={(_, next) => selectTab(next)}
        sx={{ borderBottom: 1, borderColor: "divider" }}
        aria-label={t("dash.event.tabs.label")}
      >
        <Tab value="gallery" label={t("dash.event.tabs.gallery")} />
        <Tab
          value="docs"
          label={
            documents && documents.contract.status !== "none"
              ? `${t("dash.event.tabs.docs")} · ${t(`dash.contract.status.${documents.contract.status}`)}`
              : t("dash.event.tabs.docs")
          }
        />
      </Tabs>

      {tab === "docs" && <EventDocuments event={event} data={documents} loadError={documentsError} />}

      {tab === "gallery" && (
      <>
      <BatchUploader eventId={event.id} remainingBytes={event.quotaBytes - event.totalBytes} />

      <Paper elevation={0} sx={{ p: 3 }}>
        <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 1 }}>
          <div>
            <Typography variant="h6" component="h2">
              {t("dash.event.reconcile.title")}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {t("dash.event.reconcile.text")}
            </Typography>
          </div>
          <Stack direction="row" spacing={1}>
            <Button disabled={isPending} onClick={() => reconcile(false)}>
              {t("dash.event.reconcile.compare")}
            </Button>
            <Button variant="outlined" disabled={isPending} onClick={() => reconcile(true)}>
              {t("dash.event.reconcile.apply")}
            </Button>
          </Stack>
        </Stack>
        {report && (
          <Typography variant="body2" sx={{ mt: 2 }}>
            {t("dash.event.reconcile.report", {
              r2Count: number(report.r2ObjectCount),
              r2Bytes: formatStorage(report.r2TotalBytes),
              d1Count: number(report.d1AssetCount),
              d1Bytes: formatStorage(report.d1TotalBytes),
              missingInD1: number(report.missingInD1),
              missingInR2: number(report.missingInR2.length),
            })}
          </Typography>
        )}
      </Paper>

      {!isLegacy && <MetadataCleaner eventId={event.id} photoCount={photos.length} />}

      <PhotoManager event={event} photos={photos} role={role} />

      {otherFiles.length > 0 && (
      <TableContainer component={Paper} elevation={0}>
        <Table size="small" aria-label={t("dash.event.files.label")}>
          <TableHead>
            <TableRow>
              <TableCell>{t("dash.event.files.title", { count: otherFiles.length })}</TableCell>
              <TableCell>{t("dash.event.files.type")}</TableCell>
              <TableCell align="right">{t("dash.event.files.size")}</TableCell>
              <TableCell align="right">{t("dash.event.files.downloads")}</TableCell>
              <TableCell align="right" />
            </TableRow>
          </TableHead>
          <TableBody>
            {otherFiles.map((asset) => (
              <TableRow key={asset.id} hover>
                <TableCell>
                  <Typography variant="body2" noWrap sx={{ maxWidth: 380 }}>
                    {asset.fileName}
                  </Typography>
                </TableCell>
                <TableCell>{t(`dash.event.kind.${asset.kind}`)}</TableCell>
                <TableCell align="right">{formatStorage(asset.originalBytes + asset.previewBytes)}</TableCell>
                <TableCell align="right">{asset.downloadCount}</TableCell>
                <TableCell align="right">
                  <Tooltip title={t("dash.event.files.deleteTooltip")}>
                    <span>
                      <IconButton
                        size="small"
                        aria-label={t("dash.event.files.deleteAria", { name: asset.fileName })}
                        disabled={isPending || (isLegacy && role !== "sysadmin")}
                        onClick={() => removeAsset(asset)}
                      >
                        <DeleteOutlineIcon fontSize="small" />
                      </IconButton>
                    </span>
                  </Tooltip>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      )}
      </>
      )}

      <Paper elevation={0} sx={{ p: 3, borderColor: "error.light" }}>
        <Typography variant="h6" component="h2" color="error">
          {t("dash.event.delete.title")}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          {isLegacy
            ? t("dash.event.delete.legacyText")
            : t("dash.event.delete.text")}
        </Typography>
        <Button color="error" variant="outlined" onClick={() => setConfirmDelete(true)}>
          {t("dash.event.delete.title")}
        </Button>
      </Paper>

      {editing && <EventFormDialog open onClose={() => setEditing(false)} event={event} />}

      <Dialog open={confirmDelete} onClose={isPending ? undefined : closeDelete} fullWidth maxWidth="xs">
        <DialogTitle>{t("dash.event.delete.confirmTitle", { title: event.title })}</DialogTitle>
        <DialogContent>
          <DialogContentText sx={{ mb: 2 }}>
            {isLegacy && !purgeLegacy
              ? t("dash.event.delete.keepFiles")
              : t("dash.event.delete.allFiles")}{" "}
            {intl.formatMessage(
              { id: "dash.event.delete.typeSlug" },
              { slug: <strong key="slug">{event.slug}</strong> },
            )}
          </DialogContentText>
          <TextField
            fullWidth
            size="small"
            value={deleteText}
            onChange={(e) => setDeleteText(e.target.value)}
            slotProps={{ htmlInput: { autoComplete: "off", "aria-label": t("dash.event.delete.slugAria") } }}
          />
          {canPurgeLegacy && (
            <Stack sx={{ mt: 2 }}>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={purgeLegacy}
                    onChange={(e) => {
                      setPurgeLegacy(e.target.checked);
                      setPurgeAcknowledged(false);
                    }}
                  />
                }
                label={t("dash.event.delete.purge", { prefix: event.storagePrefix })}
              />
              {purgeLegacy && (
                <Alert severity="error" sx={{ mt: 1 }}>
                  <FormControlLabel
                    control={
                      <Checkbox
                        color="error"
                        checked={purgeAcknowledged}
                        onChange={(e) => setPurgeAcknowledged(e.target.checked)}
                      />
                    }
                    label={t("dash.event.delete.purgeAck")}
                  />
                </Alert>
              )}
            </Stack>
          )}
        </DialogContent>
        <DialogActions>
          <Button color="inherit" onClick={closeDelete} disabled={isPending}>
            {t("dash.common.cancel")}
          </Button>
          <Button color="error" variant="contained" disabled={!deleteReady || isPending} onClick={removeEvent}>
            {t(isPending ? "dash.event.delete.submitting" : "dash.event.delete.submit")}
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
