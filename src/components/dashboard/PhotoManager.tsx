"use client";

import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CropLandscapeOutlinedIcon from "@mui/icons-material/CropLandscapeOutlined";
import CropPortraitOutlinedIcon from "@mui/icons-material/CropPortraitOutlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutlined";
import RadioButtonUncheckedIcon from "@mui/icons-material/RadioButtonUnchecked";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import ButtonBase from "@mui/material/ButtonBase";
import Chip from "@mui/material/Chip";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogContentText from "@mui/material/DialogContentText";
import DialogTitle from "@mui/material/DialogTitle";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import { useRouter } from "next/navigation";
import { type MouseEvent, useMemo, useState, useTransition } from "react";
import { deleteAssetsAction, updateEventAction } from "@/app/dashboard/actions";
import type { AdminAsset, AdminEvent, UserRole } from "@/lib/admin-api";
import { formatStorage } from "@/lib/admin-format";

type Orientation = "landscape" | "portrait" | "square";
type CoverSlot = "landscape" | "portrait";

const PAGE_SIZE = 120;

const ERRORS: Record<string, string> = {
  cover_must_be_landscape: "La portada horizontal debe ser una foto horizontal.",
  cover_must_be_portrait: "La portada vertical debe ser una foto vertical.",
  covers_must_differ: "Elige dos fotos distintas para las portadas.",
  invalid_cover: "Esa foto no se puede usar como portada.",
  legacy_delete_requires_sysadmin: "Solo el sysadmin puede borrar fotos de una galería legacy.",
  asset_not_in_event: "Alguna foto ya no pertenece a este evento. Recarga la página.",
};

const SLOT_LABELS: Record<CoverSlot, { title: string; hint: string }> = {
  landscape: { title: "Portada horizontal", hint: "Se muestra en computadora" },
  portrait: { title: "Portada vertical", hint: "Se muestra en celular" },
};

function orientationFrom(width: number | null | undefined, height: number | null | undefined): Orientation | null {
  if (!width || !height) return null;
  if (width === height) return "square";
  return width > height ? "landscape" : "portrait";
}

interface PhotoManagerProps {
  event: AdminEvent;
  photos: AdminAsset[];
  role: UserRole;
}

export function PhotoManager({ event, photos, role }: PhotoManagerProps) {
  const router = useRouter();
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [lastClicked, setLastClicked] = useState<number | null>(null);
  const [loadedDims, setLoadedDims] = useState<Record<string, Orientation>>({});
  const [visible, setVisible] = useState(PAGE_SIZE);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [message, setMessage] = useState<{ severity: "success" | "error"; text: string } | null>(null);
  const [isPending, startTransition] = useTransition();

  const canDelete = event.layout !== "legacy" || role === "sysadmin";
  const byId = useMemo(() => new Map(photos.map((p) => [p.id, p])), [photos]);
  const covers: Record<CoverSlot, AdminAsset | undefined> = {
    landscape: event.coverLandscapeAssetId ? byId.get(event.coverLandscapeAssetId) : undefined,
    portrait: event.coverPortraitAssetId ? byId.get(event.coverPortraitAssetId) : undefined,
  };

  // Stored dimensions first (v2 uploads); otherwise measured from the loaded preview.
  const orientationOf = (photo: AdminAsset): Orientation | null =>
    orientationFrom(photo.width, photo.height) ?? loadedDims[photo.id] ?? null;

  // Measures previews without stored dimensions (legacy imports). Also runs on
  // mount because cached images can finish loading before hydration.
  const measure = (photo: AdminAsset, img: HTMLImageElement | null) => {
    if (!img?.complete || !img.naturalWidth || orientationFrom(photo.width, photo.height)) return;
    const measured = orientationFrom(img.naturalWidth, img.naturalHeight);
    if (measured) setLoadedDims((prev) => (prev[photo.id] ? prev : { ...prev, [photo.id]: measured }));
  };

  const selectedIds = [...selected].filter((id) => byId.has(id));
  const single = selectedIds.length === 1 ? byId.get(selectedIds[0]!) : undefined;
  const singleOrientation = single ? orientationOf(single) : null;

  const toggle = (index: number, e: MouseEvent) => {
    const photo = photos[index]!;
    setSelected((prev) => {
      const next = new Set(prev);
      if (e.shiftKey && lastClicked !== null) {
        // Shift+click selects the whole range.
        const [from, to] = lastClicked < index ? [lastClicked, index] : [index, lastClicked];
        for (let i = from; i <= to; i += 1) next.add(photos[i]!.id);
      } else if (next.has(photo.id)) {
        next.delete(photo.id);
      } else {
        next.add(photo.id);
      }
      return next;
    });
    setLastClicked(index);
  };

  const setCover = (slot: CoverSlot, assetId: string | null) =>
    startTransition(async () => {
      setMessage(null);
      const result = await updateEventAction(
        event.id,
        slot === "landscape" ? { coverLandscapeAssetId: assetId } : { coverPortraitAssetId: assetId },
      );
      if (!result.ok) {
        setMessage({ severity: "error", text: ERRORS[result.error] ?? `No se pudo guardar: ${result.error}` });
        return;
      }
      setMessage({
        severity: "success",
        text: assetId ? `${SLOT_LABELS[slot].title} actualizada.` : `${SLOT_LABELS[slot].title} quitada.`,
      });
      setSelected(new Set());
      router.refresh();
    });

  const removeSelected = () =>
    startTransition(async () => {
      setMessage(null);
      const result = await deleteAssetsAction(event.id, selectedIds);
      setConfirmDelete(false);
      if (!result.ok) {
        setMessage({ severity: "error", text: ERRORS[result.error] ?? `No se pudo borrar: ${result.error}` });
        return;
      }
      setMessage({
        severity: "success",
        text: `${result.data.deleted} ${result.data.deleted === 1 ? "foto borrada" : "fotos borradas"} (${formatStorage(result.data.removedBytes)} liberados).`,
      });
      setSelected(new Set());
      router.refresh();
    });

  const canUseAs = (slot: CoverSlot) => {
    if (!single || isPending) return false;
    const other = slot === "landscape" ? covers.portrait : covers.landscape;
    if (other?.id === single.id) return false;
    // Unknown orientation (preview not loaded yet) is allowed; the API re-checks stored sizes.
    return singleOrientation === null || singleOrientation === slot;
  };

  const coverButtonHint = (slot: CoverSlot) => {
    if (!single) return "Selecciona una sola foto";
    if (singleOrientation && singleOrientation !== slot) {
      return slot === "landscape" ? "Esta foto no es horizontal" : "Esta foto no es vertical";
    }
    const other = slot === "landscape" ? covers.portrait : covers.landscape;
    if (other?.id === single.id) return "Ya es la otra portada: elige una foto distinta";
    return "";
  };

  const selectedBytes = selectedIds.reduce((sum, id) => {
    const p = byId.get(id);
    return sum + (p ? p.originalBytes + p.previewBytes : 0);
  }, 0);
  const deletingCover = selectedIds.some((id) => id === covers.landscape?.id || id === covers.portrait?.id);

  return (
    <Stack spacing={3}>
      {message && (
        <Alert severity={message.severity} onClose={() => setMessage(null)}>
          {message.text}
        </Alert>
      )}

      <Paper elevation={0} sx={{ p: 3 }}>
        <Typography variant="h6" component="h2">
          Portada de la galería
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Elige una foto horizontal y otra vertical en la cuadrícula de abajo. Sin portada se usa la primera foto.
        </Typography>
        <Stack direction={{ xs: "column", sm: "row" }} sx={{ gap: 2, alignItems: { sm: "flex-start" } }}>
          {(["landscape", "portrait"] as const).map((slot) => {
            const cover = covers[slot];
            return (
              <Box key={slot} sx={{ width: { xs: "100%", sm: slot === "landscape" ? 320 : 180 } }}>
                <Box
                  sx={{
                    aspectRatio: slot === "landscape" ? "16 / 9" : "3 / 4",
                    maxWidth: slot === "portrait" ? { xs: 180, sm: "none" } : "none",
                    borderRadius: 2,
                    overflow: "hidden",
                    border: "1px dashed",
                    borderColor: cover ? "transparent" : "divider",
                    backgroundColor: "action.hover",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {cover?.previewUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element -- signed, short-lived R2 URL
                    <img
                      src={cover.previewUrl}
                      alt={SLOT_LABELS[slot].title}
                      style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                    />
                  ) : slot === "landscape" ? (
                    <CropLandscapeOutlinedIcon color="disabled" />
                  ) : (
                    <CropPortraitOutlinedIcon color="disabled" />
                  )}
                </Box>
                <Stack direction="row" sx={{ mt: 1, alignItems: "center", justifyContent: "space-between", gap: 1 }}>
                  <Box sx={{ minWidth: 0 }}>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                      {SLOT_LABELS[slot].title}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" noWrap component="div">
                      {cover ? cover.fileName : SLOT_LABELS[slot].hint}
                    </Typography>
                  </Box>
                  {cover && (
                    <Button size="small" color="inherit" disabled={isPending} onClick={() => setCover(slot, null)}>
                      Quitar
                    </Button>
                  )}
                </Stack>
              </Box>
            );
          })}
        </Stack>
      </Paper>

      <Paper elevation={0} sx={{ p: { xs: 2, sm: 3 } }}>
        <Stack
          direction={{ xs: "column", md: "row" }}
          sx={{ justifyContent: "space-between", alignItems: { md: "center" }, gap: 1.5, mb: 2 }}
        >
          <div>
            <Typography variant="h6" component="h2">
              Fotos ({photos.length})
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Toca para seleccionar · Shift + clic selecciona un rango
            </Typography>
          </div>
          <Stack direction="row" sx={{ gap: 1, flexWrap: "wrap" }}>
            <Button
              size="small"
              color="inherit"
              disabled={photos.length === 0}
              onClick={() =>
                setSelected(selectedIds.length === photos.length ? new Set() : new Set(photos.map((p) => p.id)))
              }
            >
              {selectedIds.length === photos.length && photos.length > 0 ? "Quitar selección" : "Seleccionar todo"}
            </Button>
            {(["landscape", "portrait"] as const).map((slot) => (
              <Tooltip key={slot} title={coverButtonHint(slot)}>
                <span>
                  <Button
                    size="small"
                    variant="outlined"
                    startIcon={slot === "landscape" ? <CropLandscapeOutlinedIcon /> : <CropPortraitOutlinedIcon />}
                    disabled={!canUseAs(slot)}
                    onClick={() => single && setCover(slot, single.id)}
                  >
                    {slot === "landscape" ? "Portada horizontal" : "Portada vertical"}
                  </Button>
                </span>
              </Tooltip>
            ))}
            <Tooltip title={canDelete ? "" : "Solo el sysadmin puede borrar fotos de una galería legacy"}>
              <span>
                <Button
                  size="small"
                  variant="contained"
                  color="error"
                  startIcon={<DeleteOutlineIcon />}
                  disabled={!canDelete || selectedIds.length === 0 || isPending}
                  onClick={() => setConfirmDelete(true)}
                >
                  Borrar{selectedIds.length > 0 ? ` (${selectedIds.length})` : ""}
                </Button>
              </span>
            </Tooltip>
          </Stack>
        </Stack>

        {photos.length === 0 ? (
          <Typography variant="body2" color="text.secondary" sx={{ py: 3, textAlign: "center" }}>
            Aún no hay fotos registradas.
            {event.layout === "legacy" ? " Usa “Importar y corregir” para registrar las existentes." : ""}
          </Typography>
        ) : (
          <>
            <Box
              role="listbox"
              aria-multiselectable="true"
              aria-label="Fotos del evento"
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "repeat(3, 1fr)", sm: "repeat(4, 1fr)", md: "repeat(6, 1fr)" },
                gap: { xs: 0.75, sm: 1 },
              }}
            >
              {photos.slice(0, visible).map((photo, index) => {
                const isSelected = selected.has(photo.id);
                const orientation = orientationOf(photo);
                const coverSlot =
                  photo.id === covers.landscape?.id ? "H" : photo.id === covers.portrait?.id ? "V" : null;
                return (
                  <ButtonBase
                    key={photo.id}
                    role="option"
                    aria-selected={isSelected}
                    aria-label={photo.fileName}
                    title={photo.fileName}
                    onClick={(e) => toggle(index, e)}
                    sx={{
                      position: "relative",
                      aspectRatio: "1",
                      borderRadius: 1.5,
                      overflow: "hidden",
                      backgroundColor: "action.hover",
                      outline: isSelected ? "3px solid" : "none",
                      outlineColor: "primary.main",
                      outlineOffset: -3,
                    }}
                  >
                    {photo.previewUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element -- signed, short-lived R2 URL
                      <img
                        src={photo.previewUrl}
                        alt=""
                        loading="lazy"
                        decoding="async"
                        ref={(img) => measure(photo, img)}
                        onLoad={(e) => measure(photo, e.currentTarget)}
                        style={{
                          width: "100%",
                          height: "100%",
                          objectFit: "cover",
                          display: "block",
                          opacity: isSelected ? 0.75 : 1,
                        }}
                      />
                    ) : (
                      <Typography variant="caption" color="text.secondary" sx={{ p: 1 }}>
                        Sin vista previa
                      </Typography>
                    )}
                    <Box
                      sx={{
                        position: "absolute",
                        top: 4,
                        left: 4,
                        display: "flex",
                        color: isSelected ? "primary.main" : "common.white",
                        backgroundColor: isSelected ? "common.white" : "rgba(0,0,0,0.25)",
                        borderRadius: "50%",
                      }}
                    >
                      {isSelected ? <CheckCircleIcon fontSize="small" /> : <RadioButtonUncheckedIcon fontSize="small" />}
                    </Box>
                    {coverSlot && (
                      <Chip
                        size="small"
                        label={coverSlot === "H" ? "Portada H" : "Portada V"}
                        sx={{
                          position: "absolute",
                          bottom: 4,
                          left: 4,
                          height: 20,
                          fontSize: 11,
                          backgroundColor: "rgba(18,18,18,0.85)",
                          color: "common.white",
                        }}
                      />
                    )}
                    {orientation && orientation !== "square" && (
                      <Box
                        sx={{
                          position: "absolute",
                          top: 4,
                          right: 4,
                          display: "flex",
                          p: 0.25,
                          borderRadius: 1,
                          color: "common.white",
                          backgroundColor: "rgba(0,0,0,0.35)",
                        }}
                        aria-hidden
                      >
                        {orientation === "landscape" ? (
                          <CropLandscapeOutlinedIcon sx={{ fontSize: 16 }} />
                        ) : (
                          <CropPortraitOutlinedIcon sx={{ fontSize: 16 }} />
                        )}
                      </Box>
                    )}
                  </ButtonBase>
                );
              })}
            </Box>
            {visible < photos.length && (
              <Box sx={{ textAlign: "center", mt: 2 }}>
                <Button color="inherit" onClick={() => setVisible((v) => v + PAGE_SIZE)}>
                  Mostrar más ({photos.length - visible} restantes)
                </Button>
              </Box>
            )}
          </>
        )}
      </Paper>

      <Dialog open={confirmDelete} onClose={isPending ? undefined : () => setConfirmDelete(false)} maxWidth="xs" fullWidth>
        <DialogTitle>
          ¿Borrar {selectedIds.length} {selectedIds.length === 1 ? "foto" : "fotos"}?
        </DialogTitle>
        <DialogContent>
          <DialogContentText>
            Se borrarán de R2 el original y su WebP ({formatStorage(selectedBytes)}). No se puede deshacer.
            {deletingCover ? " Incluye una portada: la galería usará la primera foto hasta que elijas otra." : ""}
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button color="inherit" onClick={() => setConfirmDelete(false)} disabled={isPending}>
            Cancelar
          </Button>
          <Button color="error" variant="contained" onClick={removeSelected} disabled={isPending}>
            {isPending ? "Borrando..." : "Borrar"}
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
