"use client";

import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import Container from "@mui/material/Container";
import FormHelperText from "@mui/material/FormHelperText";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import {
  useActionState,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import { useIntl } from "react-intl";
import {
  verifyGalleryPinAction,
  type VerifyPinActionState,
} from "@/app/gallery/[slug]/actions";
import { PreferenceControls } from "@/components/PreferenceControls";
import { isTurnstileConfigured, TurnstileWidget } from "@/components/TurnstileWidget";
import { formatGalleryTitle } from "@/lib/format";
import { PIN_LENGTH } from "@/lib/validation";
import { BRAND_OVERLINE_SX, TOP_RIGHT_CONTROL_SX } from "@/theme/styles";

const INITIAL_STATE: VerifyPinActionState = { ok: false };

export function GalleryPinGate({ slug }: { slug: string }) {
  const intl = useIntl();
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);
  const [pin, setPin] = useState("");
  const [showIncomplete, setShowIncomplete] = useState(false);
  const [state, formAction, isPending] = useActionState(
    verifyGalleryPinAction.bind(null, slug),
    INITIAL_STATE,
  );
  // Without Turnstile configured the form works exactly as before.
  const [botReady, setBotReady] = useState(() => !isTurnstileConfigured());
  // Hides the server error once the user edits the PIN, until the next submit.
  const [dismissedState, setDismissedState] = useState<VerifyPinActionState>();

  const digits = Array.from({ length: PIN_LENGTH }, (_, i) => pin.charAt(i));
  const isIncomplete = showIncomplete && pin.length < PIN_LENGTH;
  const serverErrorCode =
    !state.ok && state !== dismissedState ? state.errorCode : undefined;

  const focusInput = (index: number) => inputRefs.current[index]?.focus();

  const updateDigits = (nextDigits: string[], focusIndex?: number) => {
    setPin(nextDigits.join("").replace(/\D/g, "").slice(0, PIN_LENGTH));
    setDismissedState(state);
    if (focusIndex !== undefined) {
      focusInput(focusIndex);
    }
  };

  /** Writes typed or pasted digits starting at `index`. */
  const writeDigits = (index: number, rawValue: string) => {
    const incoming = rawValue.replace(/\D/g, "").slice(0, PIN_LENGTH - index);
    const nextDigits = [...digits];

    if (!incoming) {
      nextDigits[index] = "";
      updateDigits(nextDigits);
      return;
    }

    nextDigits.splice(index, incoming.length, ...incoming);
    updateDigits(nextDigits, Math.min(index + incoming.length, PIN_LENGTH - 1));
  };

  const handleKeyDown = (index: number, event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Backspace") {
      const target = digits[index] ? index : index - 1;
      if (target >= 0) {
        event.preventDefault();
        const nextDigits = [...digits];
        nextDigits[target] = "";
        updateDigits(nextDigits, target);
      }
    } else if (event.key === "ArrowLeft" && index > 0) {
      event.preventDefault();
      focusInput(index - 1);
    } else if (event.key === "ArrowRight" && index < PIN_LENGTH - 1) {
      event.preventDefault();
      focusInput(index + 1);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    if (pin.length < PIN_LENGTH) {
      event.preventDefault();
      setShowIncomplete(true);
    }
  };

  const helperText = isIncomplete
    ? intl.formatMessage({ id: "auth.pinIncomplete" })
    : intl.formatMessage({ id: "auth.pinHelper" });

  return (
    <Box
      component="main"
      sx={{
        minHeight: "100dvh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        position: "relative",
        px: 2,
        py: 6,
      }}
    >
      <Box sx={TOP_RIGHT_CONTROL_SX}>
        <PreferenceControls />
      </Box>

      <Container maxWidth="xs">
        <Paper
          sx={{
            p: { xs: 3.5, sm: 4.5 },
            animation: "v24FadeUp 420ms cubic-bezier(0.22, 1, 0.36, 1)",
            "@keyframes v24FadeUp": {
              from: { opacity: 0, transform: "translateY(10px)" },
              to: { opacity: 1, transform: "translateY(0)" },
            },
          }}
        >
          <Box
            sx={{
              width: 42,
              height: 42,
              borderRadius: "50%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              border: "1px solid",
              borderColor: "divider",
              mb: 2.5,
              color: "text.secondary",
            }}
          >
            <LockOutlinedIcon fontSize="small" />
          </Box>

          <Typography
            variant="overline"
            color="text.secondary"
            sx={[BRAND_OVERLINE_SX, { mb: 0.75 }]}
          >
            {intl.formatMessage({ id: "home.brand" })}
          </Typography>
          <Typography variant="h5" component="h1" sx={{ mb: 0.5 }}>
            {formatGalleryTitle(slug)}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            {intl.formatMessage({ id: "auth.subtitle" })}
          </Typography>

          <Box
            component="form"
            noValidate
            action={formAction}
            onSubmit={handleSubmit}
            sx={{ display: "flex", flexDirection: "column", gap: 2.25 }}
          >
            <input type="hidden" name="pin" value={pin} />

            <Box>
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ display: "block", mb: 1, letterSpacing: "0.06em" }}
              >
                {intl.formatMessage({ id: "auth.pinLabel" })}
              </Typography>

              <Stack direction="row" spacing={1.5}>
                {digits.map((digit, index) => (
                  <Box
                    key={index}
                    component="input"
                    ref={(element: HTMLInputElement | null) => {
                      inputRefs.current[index] = element;
                    }}
                    type="password"
                    inputMode="numeric"
                    autoComplete={index === 0 ? "one-time-code" : "off"}
                    maxLength={PIN_LENGTH}
                    value={digit}
                    disabled={isPending}
                    aria-label={intl.formatMessage(
                      { id: "auth.otpDigitLabel" },
                      { index: index + 1 },
                    )}
                    onChange={(event: React.ChangeEvent<HTMLInputElement>) =>
                      writeDigits(index, event.target.value)
                    }
                    onKeyDown={(event: KeyboardEvent<HTMLInputElement>) =>
                      handleKeyDown(index, event)
                    }
                    onPaste={(event: React.ClipboardEvent<HTMLInputElement>) => {
                      event.preventDefault();
                      writeDigits(index, event.clipboardData.getData("text"));
                    }}
                    sx={{
                      width: "100%",
                      height: 56,
                      textAlign: "center",
                      fontSize: "1.35rem",
                      fontWeight: 600,
                      fontFamily: "inherit",
                      color: "text.primary",
                      backgroundColor: "background.default",
                      border: "1px solid",
                      borderColor: isIncomplete ? "error.main" : "divider",
                      borderRadius: 1,
                      outline: "none",
                      transition: "border-color 160ms ease, box-shadow 160ms ease",
                      "&:focus": {
                        borderColor: isIncomplete ? "error.main" : "primary.main",
                        boxShadow: "0 0 0 1px currentColor",
                      },
                      "&:disabled": { opacity: 0.6 },
                    }}
                  />
                ))}
              </Stack>

              <FormHelperText error={isIncomplete} sx={{ mt: 1 }}>
                {helperText}
              </FormHelperText>
            </Box>

            {serverErrorCode && (
              <Alert severity="error">
                {intl.formatMessage({
                  id:
                    serverErrorCode === "invalid_pin"
                      ? "auth.invalidPin"
                      : serverErrorCode === "bot_check_failed"
                        ? "auth.botCheckFailed"
                        : "auth.unexpectedError",
                })}
              </Alert>
            )}

            <TurnstileWidget action="gallery_pin" resetKey={state} onReadyChange={setBotReady} />

            <Button
              type="submit"
              variant="contained"
              size="large"
              disabled={isPending || !botReady}
              startIcon={
                isPending ? <CircularProgress size={16} color="inherit" /> : undefined
              }
              fullWidth
            >
              {intl.formatMessage({
                id: isPending ? "auth.submitting" : botReady ? "auth.submit" : "auth.botChecking",
              })}
            </Button>
          </Box>
        </Paper>
      </Container>
    </Box>
  );
}
