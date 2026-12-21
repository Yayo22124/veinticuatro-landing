"use client";

import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import { useActionState } from "react";
import { useIntl } from "react-intl";
import { acceptInviteAction, type AcceptInviteState } from "@/app/dashboard/actions";

export function AcceptInviteForm({ token, email }: { token: string; email: string }) {
  const [state, formAction, isPending] = useActionState<AcceptInviteState, FormData>(acceptInviteAction, {
    ok: false,
  });
  const intl = useIntl();
  const t = (id: string) => intl.formatMessage({ id });
  const errorId = state.error ? `dash.invite.error.${state.error}` : null;

  return (
    <Stack component="form" action={formAction} spacing={2.5}>
      {errorId && (
        <Alert severity="error">
          {t(Object.hasOwn(intl.messages, errorId) ? errorId : "dash.common.unexpectedError")}
        </Alert>
      )}
      <input type="hidden" name="token" value={token} />
      {/* Lets password managers save the credential under the right account. */}
      <input type="hidden" name="username" autoComplete="username" value={email} readOnly />
      <TextField label={t("dash.invite.email")} value={email} disabled fullWidth />
      <TextField name="name" label={t("dash.invite.name")} autoComplete="name" required fullWidth autoFocus disabled={isPending} />
      <TextField
        name="password"
        type="password"
        label={t("dash.invite.password")}
        autoComplete="new-password"
        helperText={t("dash.invite.passwordHelper")}
        required
        fullWidth
        disabled={isPending}
        slotProps={{ htmlInput: { minLength: 10 } }}
      />
      <TextField
        name="confirm"
        type="password"
        label={t("dash.invite.confirm")}
        autoComplete="new-password"
        required
        fullWidth
        disabled={isPending}
      />
      <Button
        type="submit"
        variant="contained"
        size="large"
        disabled={isPending}
        startIcon={isPending ? <CircularProgress size={16} color="inherit" /> : undefined}
      >
        {isPending ? t("dash.invite.submitting") : t("dash.invite.submit")}
      </Button>
    </Stack>
  );
}
