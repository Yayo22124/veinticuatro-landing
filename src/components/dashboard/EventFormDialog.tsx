"use client";

import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Checkbox from "@mui/material/Checkbox";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import FormControlLabel from "@mui/material/FormControlLabel";
import MenuItem from "@mui/material/MenuItem";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { useRouter } from "next/navigation";
import { type FormEvent, useState, useTransition } from "react";
import { createEventAction, type EventInput, updateEventAction } from "@/app/dashboard/actions";
import type { AdminEvent, EventStatus } from "@/lib/admin-api";
import { useDashboardIntl } from "@/lib/use-dashboard-intl";

const STATUSES: EventStatus[] = ["draft", "active", "expired", "archived"];

function slugify(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120);
}

interface EventFormDialogProps {
  open: boolean;
  onClose: () => void;
  /** When provided the dialog edits this event; otherwise it creates one. */
  event?: AdminEvent;
}

export function EventFormDialog({ open, onClose, event }: EventFormDialogProps) {
  const router = useRouter();
  const { t, error: errorText, status: statusLabel, extension: extensionLabel } = useDashboardIntl();
  const editing = Boolean(event);
  // v2 files live under events/{id}/, so their slug can change; legacy folders are named after it.
  const slugLocked = editing && event?.layout === "legacy";
  const [title, setTitle] = useState(event?.title ?? "");
  const [slug, setSlug] = useState(event?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(editing);
  const [eventDate, setEventDate] = useState(event?.eventDate ?? "");
  const [status, setStatus] = useState<EventStatus>(event?.status ?? "draft");
  const [extension, setExtension] = useState<0 | 6 | 12>(event?.extensionMonths ?? 0);
  const [clientName, setClientName] = useState(event?.clientName ?? "");
  const [clientEmail, setClientEmail] = useState(event?.clientEmail ?? "");
  const [clientPhone, setClientPhone] = useState(event?.clientPhone ?? "");
  const [eventType, setEventType] = useState(event?.eventType ?? "");
  const [eventVenue, setEventVenue] = useState(event?.eventVenue ?? "");
  const [pin, setPin] = useState("");
  const [legacy, setLegacy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (pin && !/^\d{4}$/.test(pin)) {
      setError("invalid_pin");
      return;
    }

    const input: EventInput = {
      title: title.trim(),
      eventDate: eventDate || null,
      status,
      extensionMonths: extension,
      clientName: clientName.trim() || null,
      clientEmail: clientEmail.trim() || null,
      clientPhone: clientPhone.trim() || null,
      eventType: eventType.trim() || null,
      eventVenue: eventVenue.trim() || null,
      ...(pin ? { pin } : {}),
      ...(editing ? (slug !== event!.slug ? { slug } : {}) : { slug, legacy }),
    };

    startTransition(async () => {
      const result = editing
        ? await updateEventAction(event!.id, input)
        : await createEventAction(input);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      onClose();
      if (!editing) {
        router.push(`/dashboard/events/${result.data.id}`);
      } else {
        router.refresh();
      }
    });
  };

  return (
    <Dialog open={open} onClose={isPending ? undefined : onClose} fullWidth maxWidth="sm">
      <form onSubmit={handleSubmit}>
        <DialogTitle>{t(editing ? "dash.eventForm.editTitle" : "dash.eventForm.newTitle")}</DialogTitle>
        <DialogContent>
          <Stack spacing={2.5} sx={{ pt: 1 }}>
            {error && <Alert severity="error">{errorText("dash.eventForm", error)}</Alert>}

            <TextField
              label={t("dash.eventForm.title")}
              value={title}
              required
              onChange={(e) => {
                setTitle(e.target.value);
                if (!slugTouched) setSlug(slugify(e.target.value));
              }}
            />
            <TextField
              label={t("dash.eventForm.slug")}
              value={slug}
              required
              disabled={slugLocked}
              color={editing && slug !== event!.slug ? "warning" : undefined}
              focused={editing && slug !== event!.slug ? true : undefined}
              helperText={
                slugLocked
                  ? t("dash.eventForm.slugLegacy")
                  : editing && slug !== event!.slug
                    ? t("dash.eventForm.slugChanged", { slug: slug || "…", previous: event!.slug })
                    : `/gallery/${slug || "…"}`
              }
              onChange={(e) => {
                setSlugTouched(true);
                setSlug(slugify(e.target.value));
              }}
            />
            <TextField
              label={t("dash.eventForm.date")}
              type="date"
              value={eventDate}
              onChange={(e) => setEventDate(e.target.value)}
              slotProps={{ inputLabel: { shrink: true } }}
            />
            <TextField
              label={t("dash.eventForm.clientName")}
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              slotProps={{ htmlInput: { maxLength: 120 } }}
            />
            <TextField
              label={t("dash.eventForm.clientEmail")}
              type="email"
              value={clientEmail}
              onChange={(e) => setClientEmail(e.target.value)}
              helperText={t("dash.eventForm.clientEmailHelper")}
            />
            <TextField
              label={t("dash.eventForm.clientPhone")}
              type="tel"
              value={clientPhone}
              onChange={(e) => setClientPhone(e.target.value)}
              slotProps={{ htmlInput: { maxLength: 40 } }}
            />
            <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
              <TextField
                label={t("dash.eventForm.eventType")}
                value={eventType}
                onChange={(e) => setEventType(e.target.value)}
                placeholder={t("dash.eventForm.eventTypePlaceholder")}
                sx={{ flex: 1 }}
                slotProps={{ htmlInput: { maxLength: 80 } }}
              />
              <TextField
                label={t("dash.eventForm.eventVenue")}
                value={eventVenue}
                onChange={(e) => setEventVenue(e.target.value)}
                sx={{ flex: 2 }}
                slotProps={{ htmlInput: { maxLength: 300 } }}
              />
            </Stack>
            <Typography variant="caption" color="text.secondary" sx={{ mt: -1 }}>
              {t("dash.eventForm.clientOptional")}
            </Typography>
            <TextField
              label={t(editing ? "dash.eventForm.pinNew" : "dash.eventForm.pinCreate")}
              value={pin}
              onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 4))}
              slotProps={{ htmlInput: { inputMode: "numeric", autoComplete: "off" } }}
              helperText={
                editing
                  ? event?.hasPin
                    ? t("dash.eventForm.pinKeep")
                    : t("dash.eventForm.pinMissing")
                  : t("dash.eventForm.pinRequired")
              }
            />
            <TextField select label={t("dash.eventForm.status")} value={status} onChange={(e) => setStatus(e.target.value as EventStatus)}>
              {STATUSES.map((value) => (
                <MenuItem key={value} value={value}>
                  {statusLabel(value)}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              select
              label={t("dash.eventForm.extension")}
              value={extension}
              onChange={(e) => setExtension(Number(e.target.value) as 0 | 6 | 12)}
            >
              {([0, 6, 12] as const).map((value) => (
                <MenuItem key={value} value={value}>
                  {extensionLabel(value)}
                </MenuItem>
              ))}
            </TextField>
            {!editing && (
              <FormControlLabel
                control={<Checkbox checked={legacy} onChange={(e) => setLegacy(e.target.checked)} />}
                label={t("dash.eventForm.legacy")}
              />
            )}
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={onClose} disabled={isPending} color="inherit">
            {t("dash.common.cancel")}
          </Button>
          <Button type="submit" variant="contained" disabled={isPending || !title.trim() || !slug}>
            {t(isPending ? "dash.common.saving" : editing ? "dash.common.save" : "dash.common.create")}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
