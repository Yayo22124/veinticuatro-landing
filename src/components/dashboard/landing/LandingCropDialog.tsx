"use client";

import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import LinearProgress from "@mui/material/LinearProgress";
import Slider from "@mui/material/Slider";
import Stack from "@mui/material/Stack";
import ToggleButton from "@mui/material/ToggleButton";
import ToggleButtonGroup from "@mui/material/ToggleButtonGroup";
import Typography from "@mui/material/Typography";
import { type KeyboardEvent, type PointerEvent, useEffect, useRef, useState } from "react";
import { type LandingSlot, RATIO_PARTS, type SlotRatio } from "@/content/landing-slots";
import { confirmLandingPhotoAction, requestLandingUploadAction } from "@/app/dashboard/landing/actions";
import { cropToWebp } from "@/lib/landing-webp";
import { useDashboardIntl } from "@/lib/use-dashboard-intl";

const MAX_ZOOM = 5;
/** Below this long edge (px) the crop looks soft on large screens. */
const LOW_RES_EDGE = 1600;

interface View {
  zoom: number;
  /** Center of the crop, as fractions of the photo (0–1). */
  cx: number;
  cy: number;
}

const CENTER: View = { zoom: 1, cx: 0.5, cy: 0.5 };

/** Crop size as fractions of the photo, for a photo of aspect `a` and a frame of aspect `r`. */
function cropSize(a: number, r: number, zoom: number) {
  const base = a > r ? { w: r / a, h: 1 } : { w: 1, h: a / r };
  return { w: base.w / zoom, h: base.h / zoom };
}

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

function clampView(view: View, a: number, r: number): View {
  const zoom = clamp(view.zoom, 1, MAX_ZOOM);
  const { w, h } = cropSize(a, r, zoom);
  return { zoom, cx: clamp(view.cx, w / 2, 1 - w / 2), cy: clamp(view.cy, h / 2, 1 - h / 2) };
}

interface LandingCropDialogProps {
  slot: LandingSlot;
  file: File;
  /** Object URL of `file`, owned (and revoked) by the parent. */
  url: string;
  onClose: () => void;
  onSaved: () => void;
}

/**
 * Crop preview: the photo is shown inside a frame with the slot's ratio; drag
 * to move it, zoom with the slider or the wheel. Saving cuts and encodes the
 * WebP here in the browser and uploads it straight to R2.
 */
export function LandingCropDialog({ slot, file, url, onClose, onSaved }: LandingCropDialogProps) {
  const { t, error: errorText } = useDashboardIntl();
  const [ratio, setRatio] = useState<SlotRatio>(slot.ratios[0]!);
  const [image, setImage] = useState<{ width: number; height: number } | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [view, setView] = useState<View>(CENTER);
  const [frameWidth, setFrameWidth] = useState(0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const frame = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; view: View } | null>(null);

  const [rw, rh] = RATIO_PARTS[ratio];
  const r = rw / rh;
  const a = image ? image.width / image.height : r;
  const { w, h } = cropSize(a, r, view.zoom);

  useEffect(() => {
    const el = frame.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => setFrameWidth(entry?.contentRect.width ?? 0));
    observer.observe(el);
    return () => observer.disconnect();
  }, [image]);

  const frameHeight = frameWidth / r;
  const shownWidth = frameWidth / w;
  const shownHeight = frameHeight / h;

  const update = (next: View) => setView(clampView(next, a, r));

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { x: event.clientX, y: event.clientY, view };
  };
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const start = drag.current;
    if (!start || !shownWidth) return;
    update({
      ...start.view,
      cx: start.view.cx - (event.clientX - start.x) / shownWidth,
      cy: start.view.cy - (event.clientY - start.y) / shownHeight,
    });
  };
  const onPointerUp = () => {
    drag.current = null;
  };
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = event.shiftKey ? 0.05 : 0.01;
    const moves: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    const move = moves[event.key];
    if (move) {
      event.preventDefault();
      update({ ...view, cx: view.cx + move[0], cy: view.cy + move[1] });
    } else if (event.key === "+" || event.key === "-") {
      event.preventDefault();
      update({ ...view, zoom: view.zoom * (event.key === "+" ? 1.1 : 1 / 1.1) });
    }
  };

  // Wheel zoom needs a non-passive listener to keep the dialog from scrolling.
  const viewRef = useRef(view);
  useEffect(() => {
    viewRef.current = view;
  });
  useEffect(() => {
    const el = frame.current;
    if (!el) return;
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      const current = viewRef.current;
      setView(clampView({ ...current, zoom: current.zoom * Math.exp(-event.deltaY * 0.0015) }, a, r));
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [image, a, r]);

  const crop = { x: view.cx - w / 2, y: view.cy - h / 2, w, h };
  const sourceLong = image ? Math.round(Math.max(w * image.width, h * image.height)) : 0;
  const outLong = Math.min(slot.maxEdge, sourceLong);
  const out = rw >= rh ? { width: outLong, height: Math.round((outLong * rh) / rw) } : { width: Math.round((outLong * rw) / rh), height: outLong };

  const save = async () => {
    setSaving(true);
    setError(null);
    try {
      const webp = await cropToWebp(file, crop, out.width, out.height).catch((err: Error) => {
        throw new Error(err.message === "invalid_crop" ? "invalid_crop" : "process_failed");
      });
      const target = await requestLandingUploadAction(slot.id, webp.size);
      if (!target.ok) throw new Error(target.error);
      const put = await fetch(target.data.putUrl, { method: "PUT", headers: { "Content-Type": "image/webp" }, body: webp });
      if (!put.ok) throw new Error("upload_failed");
      const saved = await confirmLandingPhotoAction(slot.id, target.data.key);
      if (!saved.ok) throw new Error(saved.error);
      onSaved();
    } catch (err) {
      const code = err instanceof TypeError ? "upload_failed" : (err as Error).message;
      setError(errorText("dash.landing", code));
      setSaving(false);
    }
  };

  return (
    <Dialog open onClose={saving ? undefined : onClose} fullWidth maxWidth="md">
      <DialogTitle>{t("dash.landing.crop.title", { slot: `${slot.id}.webp` })}</DialogTitle>
      <DialogContent>
        <Stack spacing={2}>
          <Typography variant="body2" color="text.secondary">
            {t("dash.landing.crop.help")}
          </Typography>

          {slot.ratios.length > 1 && (
            <ToggleButtonGroup
              exclusive
              size="small"
              value={ratio}
              onChange={(_, value: SlotRatio | null) => {
                if (!value) return;
                setRatio(value);
                setView(CENTER);
              }}
              aria-label={t("dash.landing.crop.ratio")}
            >
              {slot.ratios.map((value) => (
                <ToggleButton key={value} value={value}>
                  {t(`dash.landing.ratio.${value.replace(":", "x")}`)}
                </ToggleButton>
              ))}
            </ToggleButtonGroup>
          )}

          {loadFailed ? (
            <Alert severity="error">{t("dash.landing.error.invalid_file")}</Alert>
          ) : (
            <Box sx={{ display: "flex", justifyContent: "center", backgroundColor: "action.hover", borderRadius: 1, p: { xs: 1, sm: 2 } }}>
              <Box
                ref={frame}
                role="slider"
                tabIndex={0}
                aria-label={t("dash.landing.crop.area")}
                aria-valuetext={`${Math.round(crop.x * 100)}%, ${Math.round(crop.y * 100)}%`}
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={onPointerUp}
                onPointerCancel={onPointerUp}
                onKeyDown={onKeyDown}
                sx={{
                  position: "relative",
                  width: `min(100%, calc(56vh * ${r}))`,
                  aspectRatio: `${rw} / ${rh}`,
                  overflow: "hidden",
                  cursor: "grab",
                  touchAction: "none",
                  userSelect: "none",
                  backgroundColor: "#111",
                  outline: "none",
                  "&:active": { cursor: "grabbing" },
                  "&:focus-visible": { boxShadow: (theme) => `0 0 0 3px ${theme.palette.primary.main}` },
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- local blob preview */}
                <img
                  src={url}
                  alt=""
                  draggable={false}
                  onLoad={(event) => {
                    const img = event.currentTarget;
                    setImage({ width: img.naturalWidth, height: img.naturalHeight });
                  }}
                  onError={() => setLoadFailed(true)}
                  style={{
                    position: "absolute",
                    left: -(view.cx - w / 2) * shownWidth,
                    top: -(view.cy - h / 2) * shownHeight,
                    width: shownWidth || "100%",
                    height: shownHeight || "auto",
                    maxWidth: "none",
                    pointerEvents: "none",
                    opacity: image ? 1 : 0,
                  }}
                />
                {/* Rule of thirds */}
                <Box
                  aria-hidden
                  sx={{
                    position: "absolute",
                    inset: 0,
                    pointerEvents: "none",
                    boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.5)",
                    backgroundImage:
                      "linear-gradient(90deg, transparent calc(33.33% - 0.5px), rgba(255,255,255,0.35) calc(33.33% - 0.5px), rgba(255,255,255,0.35) calc(33.33% + 0.5px), transparent calc(33.33% + 0.5px), transparent calc(66.66% - 0.5px), rgba(255,255,255,0.35) calc(66.66% - 0.5px), rgba(255,255,255,0.35) calc(66.66% + 0.5px), transparent calc(66.66% + 0.5px)), linear-gradient(180deg, transparent calc(33.33% - 0.5px), rgba(255,255,255,0.35) calc(33.33% - 0.5px), rgba(255,255,255,0.35) calc(33.33% + 0.5px), transparent calc(33.33% + 0.5px), transparent calc(66.66% - 0.5px), rgba(255,255,255,0.35) calc(66.66% - 0.5px), rgba(255,255,255,0.35) calc(66.66% + 0.5px), transparent calc(66.66% + 0.5px))",
                  }}
                />
              </Box>
            </Box>
          )}

          <Stack direction="row" spacing={2} sx={{ alignItems: "center" }}>
            <Typography variant="body2" sx={{ minWidth: 48 }}>
              {t("dash.landing.crop.zoom")}
            </Typography>
            <Slider
              value={view.zoom}
              min={1}
              max={MAX_ZOOM}
              step={0.01}
              onChange={(_, value) => update({ ...view, zoom: value as number })}
              aria-label={t("dash.landing.crop.zoom")}
              disabled={!image}
            />
          </Stack>

          {image && (
            <Typography variant="body2" color="text.secondary">
              {t("dash.landing.crop.output", { file: `${slot.id}.webp`, width: out.width, height: out.height })}
            </Typography>
          )}
          {image && sourceLong < LOW_RES_EDGE && <Alert severity="warning">{t("dash.landing.crop.lowRes")}</Alert>}
          {error && <Alert severity="error">{error}</Alert>}
          {saving && <LinearProgress />}
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={saving}>
          {t("dash.common.cancel")}
        </Button>
        <Button variant="contained" onClick={save} disabled={!image || saving}>
          {saving ? t("dash.landing.saving") : t("dash.landing.save")}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
