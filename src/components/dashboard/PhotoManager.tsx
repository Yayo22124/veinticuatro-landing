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
import { useDashboardIntl } from "@/lib/use-dashboard-intl";

type Orientation = "landscape" | "portrait" | "square";
type CoverSlot = "landscape" | "portrait";

const PAGE_SIZE = 120;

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
  const { t, error: errorText } = useDashboardIntl();
  const slotTitle = (slot: CoverSlot) => t(`dash.photos.slot.${slot}`);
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
        setMessage({ severity: "error", text: errorText("dash.photos", result.error, "dash.photos.saveFailed") });
        return;
      }
      setMessage({
        severity: "success",
        text: t(assetId ? "dash.photos.coverUpdated" : "dash.photos.coverRemoved", { slot: slotTitle(slot) }),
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
        setMessage({ severity: "error", text: errorText("dash.photos", result.error, "dash.photos.deleteFailed") });
        return;
      }
      setMessage({
        severity: "success",
        text: t("dash.photos.deleted", { count: result.data.deleted, bytes: formatStorage(result.data.removedBytes) }),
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
    if (!single) return t("dash.photos.hintSelectOne");
    if (singleOrientation && singleOrientation !== slot) {
      return t(slot === "landscape" ? "dash.photos.hintNotLandscape" : "dash.photos.hintNotPortrait");
    }
    const other = slot === "landscape" ? covers.portrait : covers.landscape;
    if (other?.id === single.id) return t("dash.photos.hintOtherCover");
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
          {t("dash.photos.coverTitle")}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          {t("dash.photos.coverText")}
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
                      alt={slotTitle(slot)}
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
                      {slotTitle(slot)}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" noWrap component="div">
                      {cover ? cover.fileName : t(`dash.photos.slotHint.${slot}`)}
                    </Typography>
                  </Box>
                  {cover && (
                    <Button size="small" color="inherit" disabled={isPending} onClick={() => setCover(slot, null)}>
                      {t("dash.photos.remove")}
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
              {t("dash.photos.title", { count: photos.length })}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {t("dash.photos.hint")}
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
              {t(selectedIds.length === photos.length && photos.length > 0 ? "dash.photos.clearSelection" : "dash.photos.selectAll")}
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
                    {slotTitle(slot)}
                  </Button>
                </span>
              </Tooltip>
            ))}
            <Tooltip title={canDelete ? "" : t("dash.photos.legacyDeleteTooltip")}>
              <span>
                <Button
                  size="small"
                  variant="contained"
                  color="error"
                  startIcon={<DeleteOutlineIcon />}
                  disabled={!canDelete || selectedIds.length === 0 || isPending}
                  onClick={() => setConfirmDelete(true)}
                >
                  {t("dash.photos.deleteButton", { count: selectedIds.length })}
                </Button>
              </span>
            </Tooltip>
          </Stack>
        </Stack>

        {photos.length === 0 ? (
          <Typography variant="body2" color="text.secondary" sx={{ py: 3, textAlign: "center" }}>
            {t("dash.photos.empty")}
            {event.layout === "legacy" ? t("dash.photos.emptyLegacy") : ""}
          </Typography>
        ) : (
          <>
            <Box
              role="listbox"
              aria-multiselectable="true"
              aria-label={t("dash.photos.gridLabel")}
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
                        {t("dash.photos.noPreview")}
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
                        label={t(coverSlot === "H" ? "dash.photos.badge.landscape" : "dash.photos.badge.portrait")}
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
                  {t("dash.photos.showMore", { count: photos.length - visible })}
                </Button>
              </Box>
            )}
          </>
        )}
      </Paper>

      <Dialog open={confirmDelete} onClose={isPending ? undefined : () => setConfirmDelete(false)} maxWidth="xs" fullWidth>
        <DialogTitle>
          {t("dash.photos.confirmTitle", { count: selectedIds.length })}
        </DialogTitle>
        <DialogContent>
          <DialogContentText>
            {t("dash.photos.confirmText", { bytes: formatStorage(selectedBytes) })}
            {deletingCover ? t("dash.photos.confirmCover") : ""}
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button color="inherit" onClick={() => setConfirmDelete(false)} disabled={isPending}>
            {t("dash.common.cancel")}
          </Button>
          <Button color="error" variant="contained" onClick={removeSelected} disabled={isPending}>
            {t(isPending ? "dash.common.deleting" : "dash.common.delete")}
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
