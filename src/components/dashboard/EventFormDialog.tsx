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
import { useRouter } from "next/navigation";
import { type FormEvent, useState, useTransition } from "react";
import { createEventAction, type EventInput, updateEventAction } from "@/app/dashboard/actions";
import type { AdminEvent, EventStatus } from "@/lib/admin-api";
import { EXTENSION_LABELS, STATUS_LABELS } from "@/lib/admin-format";

const ERRORS: Record<string, string> = {
  slug_taken: "Ese slug ya existe.",
  invalid_slug: "Slug inválido: usa minúsculas, números y guiones.",
  invalid_title: "Escribe un título.",
  invalid_pin: "El PIN debe tener exactamente 4 dígitos.",
  invalid_event_date: "Fecha inválida.",
  invalid_client_email: "Correo del cliente inválido.",
  legacy_slug_locked: "El slug de una galería legacy no se puede cambiar.",
};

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
        <DialogTitle>{editing ? "Editar evento" : "Nuevo evento"}</DialogTitle>
        <DialogContent>
          <Stack spacing={2.5} sx={{ pt: 1 }}>
            {error && <Alert severity="error">{ERRORS[error] ?? `Error: ${error}`}</Alert>}

            <TextField
              label="Título"
              value={title}
              required
              onChange={(e) => {
                setTitle(e.target.value);
                if (!slugTouched) setSlug(slugify(e.target.value));
              }}
            />
            <TextField
              label="Slug (URL /gallery/…)"
              value={slug}
              required
              disabled={slugLocked}
              color={editing && slug !== event!.slug ? "warning" : undefined}
              focused={editing && slug !== event!.slug ? true : undefined}
              helperText={
                slugLocked
                  ? "Galería legacy: el slug es el nombre de su carpeta en R2 y no se puede cambiar."
                  : editing && slug !== event!.slug
                    ? `Nuevo enlace: /gallery/${slug || "…"}. El enlace anterior (/gallery/${event!.slug}) dejará de funcionar; envía el nuevo al cliente.`
                    : `/gallery/${slug || "…"}`
              }
              onChange={(e) => {
                setSlugTouched(true);
                setSlug(slugify(e.target.value));
              }}
            />
            <TextField
              label="Fecha del evento"
              type="date"
              value={eventDate}
              onChange={(e) => setEventDate(e.target.value)}
              slotProps={{ inputLabel: { shrink: true } }}
            />
            <TextField
              label="Nombre del cliente"
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              slotProps={{ htmlInput: { maxLength: 120 } }}
            />
            <TextField
              label="Correo del cliente"
              type="email"
              value={clientEmail}
              onChange={(e) => setClientEmail(e.target.value)}
              helperText="Recibe los avisos de vencimiento (7 días y 1 día antes)."
            />
            <TextField
              label={editing ? "Nuevo PIN (opcional)" : "PIN de acceso (4 dígitos)"}
              value={pin}
              onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 4))}
              slotProps={{ htmlInput: { inputMode: "numeric", autoComplete: "off" } }}
              helperText={
                editing
                  ? event?.hasPin
                    ? "Déjalo vacío para conservar el PIN actual."
                    : "Este evento aún no tiene PIN en la API."
                  : "Necesario para que el cliente entre a la galería."
              }
            />
            <TextField select label="Estado" value={status} onChange={(e) => setStatus(e.target.value as EventStatus)}>
              {(Object.keys(STATUS_LABELS) as EventStatus[]).map((value) => (
                <MenuItem key={value} value={value}>
                  {STATUS_LABELS[value]}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              select
              label="Extensión de almacenamiento"
              value={extension}
              onChange={(e) => setExtension(Number(e.target.value) as 0 | 6 | 12)}
            >
              {([0, 6, 12] as const).map((value) => (
                <MenuItem key={value} value={value}>
                  {EXTENSION_LABELS[value]}
                </MenuItem>
              ))}
            </TextField>
            {!editing && (
              <FormControlLabel
                control={<Checkbox checked={legacy} onChange={(e) => setLegacy(e.target.checked)} />}
                label="Galería existente en R2 (legacy: usa la carpeta {slug}/ sin mover archivos)"
              />
            )}
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={onClose} disabled={isPending} color="inherit">
            Cancelar
          </Button>
          <Button type="submit" variant="contained" disabled={isPending || !title.trim() || !slug}>
            {isPending ? "Guardando..." : editing ? "Guardar" : "Crear"}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
