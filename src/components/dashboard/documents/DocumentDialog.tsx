"use client";

import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import InputAdornment from "@mui/material/InputAdornment";
import LinearProgress from "@mui/material/LinearProgress";
import MenuItem from "@mui/material/MenuItem";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { useRouter } from "next/navigation";
import { type FormEvent, useRef, useState } from "react";
import {
  registerDocumentAction,
  requestDocumentUploadAction,
  updateDocumentAction,
} from "@/app/dashboard/document-actions";
import {
  type DocumentKind,
  type EventDocument,
  type PaymentType,
  parsePesos,
  pesosInput,
} from "@/lib/contract-types";
import { formatStorage } from "@/lib/admin-format";
import { useDashboardIntl } from "@/lib/use-dashboard-intl";

const PAYMENT_TYPES: PaymentType[] = ["deposit", "balance", "products", "other"];
const ACCEPT = ".pdf,.jpg,.jpeg,.png,.webp,.heic,.heif,application/pdf,image/*";
const MAX_BYTES = 25 * 1024 ** 2;

function todayInMexico(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Mexico_City" }).format(new Date());
}

function putFile(url: string, file: File, onProgress: (ratio: number) => void): Promise<void> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", url);
    xhr.setRequestHeader("Content-Type", file.type || "application/octet-stream");
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(e.loaded / e.total);
    xhr.onload = () => (xhr.status >= 200 && xhr.status < 300 ? resolve() : reject(new Error(`upload_http_${xhr.status}`)));
    xhr.onerror = () => reject(new Error("upload_network"));
    xhr.send(file);
  });
}

interface DocumentDialogProps {
  eventId: string;
  kind: DocumentKind;
  /** Edits this document (metadata and, optionally, its file). */
  document?: EventDocument;
  /** Suggested payment type for a new receipt. */
  defaultPaymentType?: PaymentType;
  onClose: () => void;
}

export function DocumentDialog({ eventId, kind, document, defaultPaymentType, onClose }: DocumentDialogProps) {
  const router = useRouter();
  const { t, error: errorText } = useDashboardIntl();
  const isReceipt = kind === "payment_receipt";
  const fileInput = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [paymentType, setPaymentType] = useState<PaymentType>(
    document?.paymentType ?? defaultPaymentType ?? "deposit",
  );
  const [amount, setAmount] = useState(pesosInput(document?.amountCents));
  const [paidAt, setPaidAt] = useState(document?.paidAt ?? (isReceipt ? todayInMexico() : ""));
  const [note, setNote] = useState(document?.note ?? "");
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const busy = progress !== null;

  const amountCents = amount.trim() ? parsePesos(amount) : null;
  const amountInvalid = amount.trim() !== "" && amountCents === null;

  const pickFile = (picked: File | undefined) => {
    setError(null);
    if (!picked) return;
    if (picked.size > MAX_BYTES) {
      setError("document_too_large");
      return;
    }
    setFile(picked);
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (amountInvalid || (!document && !file)) return;
    setError(null);
    setProgress(0);

    try {
      let uploaded: { key: string; fileName: string } | null = null;
      if (file) {
        const target = await requestDocumentUploadAction(eventId, {
          fileName: file.name,
          size: file.size,
          contentType: file.type || "application/octet-stream",
        });
        if (!target.ok) throw new Error(target.error);
        await putFile(target.data.url, file, (ratio) => setProgress(Math.round(ratio * 95)));
        uploaded = { key: target.data.key, fileName: file.name };
      }

      const meta = {
        paymentType: isReceipt ? paymentType : null,
        amountCents: isReceipt ? amountCents : null,
        paidAt: paidAt || null,
        note: note.trim() || null,
      };
      const result = document
        ? await updateDocumentAction(eventId, document.id, { ...meta, ...(uploaded ?? {}) })
        : await registerDocumentAction(eventId, { ...meta, kind, key: uploaded!.key, fileName: uploaded!.fileName });
      if (!result.ok) throw new Error(result.error);
      router.refresh();
      onClose();
    } catch (err) {
      setProgress(null);
      setError(err instanceof Error ? err.message : "unexpected");
    }
  };

  const title = document
    ? t("dash.docs.dialog.editTitle")
    : t(isReceipt ? "dash.docs.dialog.newReceipt" : kind === "physical_contract" ? "dash.docs.dialog.newPhysical" : "dash.docs.dialog.newOther");

  return (
    <Dialog open onClose={busy ? undefined : onClose} fullWidth maxWidth="xs">
      <form onSubmit={submit}>
        <DialogTitle>{title}</DialogTitle>
        <DialogContent>
          <Stack spacing={2.25} sx={{ pt: 1 }}>
            {error && <Alert severity="error">{errorText("dash.docs", error)}</Alert>}

            <Box>
              <input
                ref={fileInput}
                type="file"
                accept={ACCEPT}
                hidden
                onChange={(e) => pickFile(e.target.files?.[0])}
              />
              <Button variant="outlined" fullWidth disabled={busy} onClick={() => fileInput.current?.click()}>
                {t(file ? "dash.docs.dialog.changeFile" : document ? "dash.docs.dialog.replaceFile" : "dash.docs.dialog.chooseFile")}
              </Button>
              <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 0.75 }} noWrap>
                {file
                  ? `${file.name} · ${formatStorage(file.size)}`
                  : document
                    ? t("dash.docs.dialog.currentFile", { name: document.fileName })
                    : t("dash.docs.dialog.fileHint")}
              </Typography>
            </Box>

            {isReceipt && (
              <>
                <TextField
                  select
                  label={t("dash.docs.field.paymentType")}
                  value={paymentType}
                  onChange={(e) => setPaymentType(e.target.value as PaymentType)}
                  disabled={busy}
                >
                  {PAYMENT_TYPES.map((value) => (
                    <MenuItem key={value} value={value}>
                      {t(`dash.docs.paymentType.${value}`)}
                    </MenuItem>
                  ))}
                </TextField>
                <TextField
                  label={t("dash.docs.field.amount")}
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  error={amountInvalid}
                  helperText={amountInvalid ? t("dash.docs.field.amountInvalid") : undefined}
                  disabled={busy}
                  slotProps={{
                    htmlInput: { inputMode: "decimal" },
                    input: {
                      startAdornment: <InputAdornment position="start">$</InputAdornment>,
                      endAdornment: <InputAdornment position="end">MXN</InputAdornment>,
                    },
                  }}
                />
              </>
            )}
            <TextField
              label={t(isReceipt ? "dash.docs.field.paidAt" : "dash.docs.field.signedAt")}
              type="date"
              value={paidAt}
              onChange={(e) => setPaidAt(e.target.value)}
              disabled={busy}
              slotProps={{ inputLabel: { shrink: true } }}
            />
            <TextField
              label={t("dash.docs.field.note")}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              multiline
              minRows={2}
              disabled={busy}
              slotProps={{ htmlInput: { maxLength: 500 } }}
            />
            {busy && <LinearProgress variant="determinate" value={progress ?? 0} />}
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button color="inherit" onClick={onClose} disabled={busy}>
            {t("dash.common.cancel")}
          </Button>
          <Button type="submit" variant="contained" disabled={busy || amountInvalid || (!document && !file)}>
            {t(busy ? "dash.common.saving" : "dash.common.save")}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
