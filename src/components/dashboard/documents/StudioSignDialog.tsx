"use client";

import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogContentText from "@mui/material/DialogContentText";
import DialogTitle from "@mui/material/DialogTitle";
import LinearProgress from "@mui/material/LinearProgress";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { signContractAsStudioAction } from "@/app/dashboard/document-actions";
import { SignaturePad, type SignaturePadHandle } from "@/components/SignaturePad";
import { useDashboardIntl } from "@/lib/use-dashboard-intl";

interface StudioSignDialogProps {
  eventId: string;
  representative: string;
  onClose: () => void;
}

export function StudioSignDialog({ eventId, representative, onClose }: StudioSignDialogProps) {
  const router = useRouter();
  const { t, error: errorText } = useDashboardIntl();
  const pad = useRef<SignaturePadHandle>(null);
  const [hasSignature, setHasSignature] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const sign = () => {
    const signature = pad.current?.toDataUrl();
    if (!signature) return;
    startTransition(async () => {
      setError(null);
      const result = await signContractAsStudioAction(eventId, signature);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      router.refresh();
      onClose();
    });
  };

  return (
    <Dialog open onClose={isPending ? undefined : onClose} fullWidth maxWidth="sm">
      <DialogTitle>{t("dash.contract.sign.title")}</DialogTitle>
      <DialogContent>
        <DialogContentText sx={{ mb: 2 }}>{t("dash.contract.sign.text", { name: representative })}</DialogContentText>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {errorText("dash.contract", error)}
          </Alert>
        )}
        <SignaturePad
          ref={pad}
          label={representative}
          clearLabel={t("dash.contract.sign.clear")}
          hint={t("dash.contract.sign.hint")}
          disabled={isPending}
          onChange={setHasSignature}
        />
        {isPending && <LinearProgress sx={{ mt: 2 }} />}
        {isPending && (
          <DialogContentText variant="caption" sx={{ mt: 1 }}>
            {t("dash.contract.sign.generating")}
          </DialogContentText>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button color="inherit" onClick={onClose} disabled={isPending}>
          {t("dash.common.cancel")}
        </Button>
        <Button variant="contained" onClick={sign} disabled={isPending || !hasSignature}>
          {t("dash.contract.sign.submit")}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
