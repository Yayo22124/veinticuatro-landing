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
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import {
  deleteAssetAction,
  deleteEventAction,
  reconcileEventAction,
  updateEventAction,
  type ReconcileReport,
} from "@/app/dashboard/actions";
import { BatchUploader } from "@/components/dashboard/BatchUploader";
import { EventFormDialog } from "@/components/dashboard/EventFormDialog";
import type { AdminAsset, AdminEvent, UserRole } from "@/lib/admin-api";
import {
  EXTENSION_LABELS,
  formatDate,
  formatStorage,
  LIFECYCLE_COLORS,
  LIFECYCLE_LABELS,
} from "@/lib/admin-format";

const DELETE_ERRORS: Record<string, string> = {
  confirmation_required: "Escribe el slug exacto para confirmar.",
  legacy_purge_requires_sysadmin: "Solo el sysadmin puede borrar los archivos de una galería legacy.",
  unexpected_storage_prefix: "La carpeta del evento no coincide con la esperada; no se borró nada.",
};

const KIND_LABELS: Record<AdminAsset["kind"], string> = {
  photo: "Foto",
  video: "Video",
  zip: "ZIP",
  file: "Archivo",
};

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
}

export function EventDetail({ event, assets, role }: EventDetailProps) {
  const router = useRouter();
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
        setMessage({ severity: "error", text: `Reconciliación falló: ${result.error}` });
        return;
      }
      setReport(result.data);
      if (apply) {
        setMessage({ severity: "success", text: `Importados ${result.data.imported} archivos y bytes actualizados.` });
        router.refresh();
      }
    });

  const removeAsset = (asset: AdminAsset) => {
    if (!window.confirm(`¿Borrar "${asset.fileName}" de R2? Esta acción no se puede deshacer.`)) return;
    startTransition(async () => {
      const result = await deleteAssetAction(event.id, asset.id);
      if (!result.ok) setMessage({ severity: "error", text: `No se pudo borrar: ${result.error}` });
      router.refresh();
    });
  };

  const publish = () =>
    startTransition(async () => {
      const result = await updateEventAction(event.id, { status: "active" });
      if (!result.ok) {
        setMessage({ severity: "error", text: `No se pudo publicar: ${result.error}` });
        return;
      }
      setMessage({ severity: "success", text: "Galería publicada: el cliente ya puede entrar con su PIN." });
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
        setMessage({ severity: "error", text: DELETE_ERRORS[result.error] ?? `No se pudo borrar: ${result.error}` });
      }
    });

  return (
    <Stack spacing={3}>
      <div>
        <Button component={Link} href="/dashboard" startIcon={<ArrowBackIcon />} size="small" color="inherit">
          Eventos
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
                label={LIFECYCLE_LABELS[event.lifecycle]}
                color={LIFECYCLE_COLORS[event.lifecycle]}
              />
              {isLegacy && <Chip size="small" label="legacy" variant="outlined" />}
              <Typography variant="body2" color="text.secondary">
                {formatDate(event.eventDate)} · {event.storagePrefix}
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
              Ver galería
            </Button>
            <Button variant="outlined" onClick={() => setEditing(true)}>
              Editar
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
              Publicar
            </Button>
          }
        >
          Borrador: la galería no es visible para el cliente (ni en “Ver galería”) hasta que la publiques.
          {!event.hasPin && " Primero asígnale un PIN en “Editar”."}
        </Alert>
      )}
      {event.lifecycle === "expired_pending_delete" && (
        <Alert severity="error">
          Este evento venció el {formatDate(event.expiresAt)} y espera borrado manual. Si el cliente pagó una
          extensión, edítalo para extender su vigencia; si no, elimínalo al final de esta página.
        </Alert>
      )}
      {event.lifecycle === "expiring" && (
        <Alert severity="warning">
          Vence {days === 1 ? "mañana" : `en ${days} días`}.{" "}
          {event.clientEmail
            ? `El cliente recibe avisos automáticos en ${event.clientEmail}.`
            : "Agrega el correo del cliente para que reciba los avisos automáticos."}
        </Alert>
      )}
      {isLegacy && (
        <Alert severity="info">
          Galería legacy: sigue leyendo su carpeta original <code>{event.storagePrefix}</code>. Si su slug está en{" "}
          <code>GALLERY_PINS</code>, el PIN y el acceso se controlan desde Vercel. Borrar este evento solo lo quita de
          D1; sus archivos en R2 se conservan salvo que el sysadmin elija purgarlos.
        </Alert>
      )}
      {!event.hasPin && !isLegacy && (
        <Alert severity="warning">Este evento no tiene PIN: el cliente no podrá entrar. Asígnalo en “Editar”.</Alert>
      )}

      <Stack direction="row" sx={{ gap: 2, flexWrap: "wrap" }}>
        <Stat
          label="Consumo en R2"
          value={formatStorage(event.totalBytes)}
          hint={`de ${formatStorage(event.quotaBytes)}`}
        />
        <Stat label="Visitas" value={event.viewCount.toLocaleString("es-MX")} hint="únicas por día" />
        <Stat label="Descargas" value={event.downloadCount.toLocaleString("es-MX")} />
        <Stat
          label="Cliente"
          value={event.clientName ?? "—"}
          hint={event.clientEmail ?? "sin correo para avisos"}
        />
        <Stat
          label="Expira"
          value={formatDate(event.expiresAt)}
          hint={`${days > 1 ? `en ${days} días` : days === 1 ? "mañana" : "vencido"} · ${EXTENSION_LABELS[event.extensionMonths]}`}
        />
      </Stack>

      <BatchUploader eventId={event.id} remainingBytes={event.quotaBytes - event.totalBytes} />

      <Paper elevation={0} sx={{ p: 3 }}>
        <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 1 }}>
          <div>
            <Typography variant="h6" component="h2">
              Reconciliar con R2
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Compara D1 con el contenido real del bucket. “Importar” registra archivos faltantes (p. ej. galerías
              legacy) y corrige el consumo. Nunca borra nada.
            </Typography>
          </div>
          <Stack direction="row" spacing={1}>
            <Button disabled={isPending} onClick={() => reconcile(false)}>
              Comparar
            </Button>
            <Button variant="outlined" disabled={isPending} onClick={() => reconcile(true)}>
              Importar y corregir
            </Button>
          </Stack>
        </Stack>
        {report && (
          <Typography variant="body2" sx={{ mt: 2 }}>
            R2: {report.r2ObjectCount} objetos, {formatStorage(report.r2TotalBytes)} · D1:{" "}
            {report.d1AssetCount} archivos, {formatStorage(report.d1TotalBytes)} · Sin registrar en D1:{" "}
            {report.missingInD1} · En D1 pero no en R2: {report.missingInR2.length}
          </Typography>
        )}
      </Paper>

      <TableContainer component={Paper} elevation={0}>
        <Table size="small" aria-label="Archivos">
          <TableHead>
            <TableRow>
              <TableCell>Archivo ({assets.length})</TableCell>
              <TableCell>Tipo</TableCell>
              <TableCell align="right">Tamaño</TableCell>
              <TableCell align="right">Descargas</TableCell>
              <TableCell align="right" />
            </TableRow>
          </TableHead>
          <TableBody>
            {assets.length === 0 && (
              <TableRow>
                <TableCell colSpan={5}>
                  <Typography variant="body2" color="text.secondary" sx={{ py: 2, textAlign: "center" }}>
                    Sin archivos registrados.{isLegacy ? " Usa “Importar y corregir” para registrar los existentes." : ""}
                  </Typography>
                </TableCell>
              </TableRow>
            )}
            {assets.map((asset) => (
              <TableRow key={asset.id} hover>
                <TableCell>
                  <Typography variant="body2" noWrap sx={{ maxWidth: 380 }}>
                    {asset.fileName}
                  </Typography>
                  {asset.kind === "photo" && !asset.previewKey && (
                    <Typography variant="caption" color="warning.main">
                      Sin WebP: no aparece en la galería
                    </Typography>
                  )}
                </TableCell>
                <TableCell>{KIND_LABELS[asset.kind]}</TableCell>
                <TableCell align="right">{formatStorage(asset.originalBytes + asset.previewBytes)}</TableCell>
                <TableCell align="right">{asset.downloadCount}</TableCell>
                <TableCell align="right">
                  <Tooltip title="Borrar de R2">
                    <span>
                      <IconButton
                        size="small"
                        aria-label={`Borrar ${asset.fileName}`}
                        disabled={isPending}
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

      <Paper elevation={0} sx={{ p: 3, borderColor: "error.light" }}>
        <Typography variant="h6" component="h2" color="error">
          Eliminar evento
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          {isLegacy
            ? "Quita el evento de D1 (métricas incluidas). Por defecto los archivos legacy en R2 se conservan."
            : "Borra el evento, sus métricas y TODOS sus archivos en R2."}
        </Typography>
        <Button color="error" variant="outlined" onClick={() => setConfirmDelete(true)}>
          Eliminar evento
        </Button>
      </Paper>

      {editing && <EventFormDialog open onClose={() => setEditing(false)} event={event} />}

      <Dialog open={confirmDelete} onClose={isPending ? undefined : closeDelete} fullWidth maxWidth="xs">
        <DialogTitle>¿Eliminar “{event.title}”?</DialogTitle>
        <DialogContent>
          <DialogContentText sx={{ mb: 2 }}>
            {isLegacy && !purgeLegacy
              ? "Se quitará el registro y sus métricas. Los archivos en R2 se conservan."
              : "Se borrarán el registro, sus métricas y todos sus archivos en R2. No se puede deshacer."}{" "}
            Escribe <strong>{event.slug}</strong> para confirmar.
          </DialogContentText>
          <TextField
            fullWidth
            size="small"
            value={deleteText}
            onChange={(e) => setDeleteText(e.target.value)}
            slotProps={{ htmlInput: { autoComplete: "off", "aria-label": "Slug del evento" } }}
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
                label={`También borrar la carpeta ${event.storagePrefix} en R2`}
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
                    label="Entiendo que la galería del cliente dejará de funcionar y los archivos no se pueden recuperar."
                  />
                </Alert>
              )}
            </Stack>
          )}
        </DialogContent>
        <DialogActions>
          <Button color="inherit" onClick={closeDelete} disabled={isPending}>
            Cancelar
          </Button>
          <Button color="error" variant="contained" disabled={!deleteReady || isPending} onClick={removeEvent}>
            {isPending ? "Eliminando..." : "Eliminar"}
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
