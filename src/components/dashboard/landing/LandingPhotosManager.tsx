"use client";

import AddPhotoAlternateOutlinedIcon from "@mui/icons-material/AddPhotoAlternateOutlined";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogContentText from "@mui/material/DialogContentText";
import DialogTitle from "@mui/material/DialogTitle";
import Paper from "@mui/material/Paper";
import Snackbar from "@mui/material/Snackbar";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { type ChangeEvent, useRef, useState } from "react";
import { LANDING_SLOT_GROUPS, type LandingSlot, type LandingSlotGroup } from "@/content/landing-slots";
import type { LandingPhotoInfo } from "@/lib/landing-photos-scan";
import { useDashboardIntl } from "@/lib/use-dashboard-intl";
import { LandingCropDialog } from "./LandingCropDialog";

const ACCEPT = "image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp";
const ACCEPTED_TYPE = /^image\/(jpeg|png|webp)$/;
const MAX_BYTES = 80 * 1024 * 1024;

interface LandingPhotosManagerProps {
  photos: Record<string, LandingPhotoInfo>;
  /** Only with `pnpm dev`: the files live in the repository. */
  editable: boolean;
}

export function LandingPhotosManager({ photos, editable }: LandingPhotosManagerProps) {
  const { t, intl } = useDashboardIntl();
  const router = useRouter();
  const lang = intl.locale.startsWith("en") ? "en" : "es";
  const input = useRef<HTMLInputElement>(null);
  const [picking, setPicking] = useState<LandingSlot | null>(null);
  const [cropping, setCropping] = useState<{ slot: LandingSlot; file: File; url: string } | null>(null);
  const [removing, setRemoving] = useState<LandingSlot | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const pick = (slot: LandingSlot) => {
    setPicking(slot);
    setError(null);
    input.current?.click();
  };

  const onFile = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || !picking) return;
    if (!ACCEPTED_TYPE.test(file.type)) return setError(t("dash.landing.error.invalid_file"));
    if (file.size > MAX_BYTES) return setError(t("dash.landing.error.too_large"));
    setCropping({ slot: picking, file, url: URL.createObjectURL(file) });
  };

  const closeCrop = () => {
    if (cropping) URL.revokeObjectURL(cropping.url);
    setCropping(null);
  };

  const remove = async () => {
    if (!removing) return;
    setBusy(true);
    try {
      const response = await fetch(`/dashboard/landing/photos?slot=${encodeURIComponent(removing.id)}`, { method: "DELETE", redirect: "manual" });
      if (!response.ok) {
        const body = (await response.json().catch(() => ({}))) as { error?: string };
        throw new Error(body.error ?? `http_${response.status}`);
      }
      setRemoving(null);
      setMessage(t("dash.landing.removed"));
      router.refresh();
    } catch (err) {
      setError(t("dash.common.errorWithCode", { code: (err as Error).message }));
      setRemoving(null);
    } finally {
      setBusy(false);
    }
  };

  /** Galleries show their photos plus one empty space to add the next. */
  const visibleSlots = (group: LandingSlotGroup) => {
    if (!group.series) return group.slots;
    const filled = group.slots.filter((slot) => photos[slot.id]);
    const next = group.slots.find((slot) => !photos[slot.id]);
    return next && editable ? [...filled, next] : filled;
  };

  return (
    <Stack spacing={3}>
      <Box>
        <Typography component="h1" variant="h4" sx={{ fontWeight: 600 }}>
          {t("dash.landing.title")}
        </Typography>
        <Typography color="text.secondary" sx={{ mt: 1, maxWidth: 720 }}>
          {t("dash.landing.intro")}
        </Typography>
      </Box>

      {editable ? (
        <Alert severity="info">{t("dash.landing.devNotice")}</Alert>
      ) : (
        <Alert severity="warning">{t("dash.landing.prodNotice")}</Alert>
      )}
      {error && (
        <Alert severity="error" onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      <input ref={input} type="file" accept={ACCEPT} hidden onChange={onFile} />

      {LANDING_SLOT_GROUPS.map((group) => {
        const slots = visibleSlots(group);
        const count = group.series ? group.slots.filter((slot) => photos[slot.id]).length : null;
        return (
          <Paper key={group.id} variant="outlined" sx={{ p: { xs: 2, sm: 3 } }} component="section" aria-labelledby={`landing-group-${group.id}`}>
            <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "baseline", gap: 2, flexWrap: "wrap" }}>
              <Typography id={`landing-group-${group.id}`} component="h2" variant="h6">
                {group.title[lang]}
              </Typography>
              {count !== null && group.series && (
                <Typography variant="body2" color="text.secondary">
                  {t("dash.landing.seriesCount", { count, max: group.series.max })}
                </Typography>
              )}
            </Stack>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              {group.text[lang]}
            </Typography>

            {slots.length === 0 ? (
              <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
                {t("dash.landing.emptySeries")}
              </Typography>
            ) : (
              <Box sx={{ mt: 2, display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(170px, 1fr))", gap: 2 }}>
                {slots.map((slot) => {
                  const photo = photos[slot.id] ?? null;
                  return (
                    <Box key={slot.id}>
                      <Box
                        sx={{
                          position: "relative",
                          height: 180,
                          borderRadius: 1,
                          overflow: "hidden",
                          backgroundColor: "action.hover",
                          border: photo ? "none" : "1px dashed",
                          borderColor: "divider",
                          display: "grid",
                          placeItems: "center",
                        }}
                      >
                        {photo ? (
                          <Image src={photo.src} alt={slot.label[lang]} fill sizes="220px" style={{ objectFit: "contain" }} />
                        ) : (
                          <AddPhotoAlternateOutlinedIcon color="disabled" />
                        )}
                      </Box>
                      <Typography variant="body2" sx={{ mt: 1, fontWeight: 500 }}>
                        {slot.label[lang]}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
                        {photo
                          ? `${decodeURIComponent(photo.src.split("/").pop()!.split("?")[0]!)} · ${photo.width} × ${photo.height}`
                          : `${slot.id}.webp · ${slot.ratios.join(" / ")}`}
                      </Typography>
                      {editable && (
                        <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
                          <Button size="small" variant={photo ? "outlined" : "contained"} onClick={() => pick(slot)}>
                            {photo ? t("dash.landing.replace") : t("dash.landing.upload")}
                          </Button>
                          {photo && (
                            <Button size="small" color="error" onClick={() => setRemoving(slot)}>
                              {t("dash.landing.remove")}
                            </Button>
                          )}
                        </Stack>
                      )}
                    </Box>
                  );
                })}
              </Box>
            )}
          </Paper>
        );
      })}

      {cropping && (
        <LandingCropDialog
          slot={cropping.slot}
          file={cropping.file}
          url={cropping.url}
          onClose={closeCrop}
          onSaved={() => {
            closeCrop();
            setMessage(t("dash.landing.saved"));
            router.refresh();
          }}
        />
      )}

      <Dialog open={Boolean(removing)} onClose={busy ? undefined : () => setRemoving(null)}>
        <DialogTitle>{t("dash.landing.removeTitle")}</DialogTitle>
        <DialogContent>
          <DialogContentText>{t("dash.landing.removeText", { slot: removing?.id ?? "" })}</DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setRemoving(null)} disabled={busy}>
            {t("dash.common.cancel")}
          </Button>
          <Button color="error" variant="contained" onClick={remove} disabled={busy}>
            {busy ? t("dash.common.deleting") : t("dash.landing.remove")}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar open={Boolean(message)} autoHideDuration={6000} onClose={() => setMessage(null)} message={message} />
    </Stack>
  );
}
