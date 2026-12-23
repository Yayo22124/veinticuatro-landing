"use client";

import AddIcon from "@mui/icons-material/Add";
import CloseIcon from "@mui/icons-material/Close";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutlined";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import DownloadIcon from "@mui/icons-material/Download";
import OpenInFullIcon from "@mui/icons-material/OpenInFull";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Checkbox from "@mui/material/Checkbox";
import CircularProgress from "@mui/material/CircularProgress";
import Container from "@mui/material/Container";
import Dialog from "@mui/material/Dialog";
import Divider from "@mui/material/Divider";
import FormControlLabel from "@mui/material/FormControlLabel";
import IconButton from "@mui/material/IconButton";
import MenuItem from "@mui/material/MenuItem";
import Paper from "@mui/material/Paper";
import Radio from "@mui/material/Radio";
import RadioGroup from "@mui/material/RadioGroup";
import Stack from "@mui/material/Stack";
import Step from "@mui/material/Step";
import StepLabel from "@mui/material/StepLabel";
import Stepper from "@mui/material/Stepper";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { type ReactNode, useEffect, useRef, useState, useTransition } from "react";
import { useIntl } from "react-intl";
import {
  clientContractPdfAction,
  previewClientContractAction,
  signClientContractAction,
} from "@/app/contract/[token]/actions";
import { PreferenceControls } from "@/components/PreferenceControls";
import { SignaturePad, type SignaturePadHandle } from "@/components/SignaturePad";
import { isTurnstileConfigured, TurnstileWidget } from "@/components/TurnstileWidget";
import {
  type ContractAmounts,
  type ContractClient,
  formatMoney,
  PRINT_FINISHES,
  PRINT_SIZES,
  type PrintFinish,
  type PrintSize,
  type PublicContract,
} from "@/lib/contract-types";
import { BRAND_OVERLINE_SX, TOP_RIGHT_CONTROL_SX } from "@/theme/styles";

const STEPS = ["read", "details", "review", "sign", "done"] as const;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[+\d][\d\s().-]{6,}$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

interface PrintLine {
  size: PrintSize;
  finish: PrintFinish;
  quantity: number;
}

interface FormState {
  fullName: string;
  phone: string;
  email: string;
  eventType: string;
  eventDate: string;
  venue: string;
  extendedVersion: boolean;
  photobookQuantity: number;
  prints: PrintLine[];
  otherProduct: string;
}

type FieldErrors = Partial<Record<keyof FormState, string>>;

function Shell({ children, title }: { children: ReactNode; title?: string }) {
  const intl = useIntl();
  return (
    <Box component="main" sx={{ minHeight: "100dvh", position: "relative", px: 2, py: { xs: 9, sm: 8 } }}>
      <Box sx={TOP_RIGHT_CONTROL_SX}>
        <PreferenceControls />
      </Box>
      <Container maxWidth="md">
        <Typography variant="overline" color="text.secondary" sx={[BRAND_OVERLINE_SX, { mb: 0.5 }]}>
          {intl.formatMessage({ id: "home.brand" })}
        </Typography>
        <Typography variant="h4" component="h1" sx={{ mb: 0.5 }}>
          {intl.formatMessage({ id: "contract.heading" })}
        </Typography>
        {title && (
          <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
            {title}
          </Typography>
        )}
        {children}
      </Container>
    </Box>
  );
}

export function ContractUnavailable({ reason, title }: { reason: "not_found" | "updating"; title?: string }) {
  const intl = useIntl();
  return (
    <Shell title={title}>
      <Paper sx={{ p: { xs: 3, sm: 4 }, mt: 2 }}>
        <Typography variant="h6" component="h2" sx={{ mb: 1 }}>
          {intl.formatMessage({ id: `contract.unavailable.${reason}.title` })}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {intl.formatMessage({ id: `contract.unavailable.${reason}.text` })}
        </Typography>
      </Paper>
    </Shell>
  );
}

/** Width the contract page is laid out at (letter page plus margins), then scaled down to fit. */
const PAGE_WIDTH = 860;

/**
 * Renders the contract at desktop width and scales it as a whole to the space
 * available, so narrow screens see the same page smaller (no reflow, no
 * horizontal scroll). The iframe scrolls vertically inside the box.
 */
function ScaledFrame({ html, title }: { html: string; title: string }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<{ width: number; height: number } | null>(null);

  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry) setSize({ width: entry.contentRect.width, height: entry.contentRect.height });
    });
    observer.observe(box);
    return () => observer.disconnect();
  }, []);

  const scale = size ? Math.min(1, size.width / PAGE_WIDTH) : 1;
  return (
    <Box ref={boxRef} sx={{ position: "absolute", inset: 0, overflow: "hidden", bgcolor: "#e9e8e5" }}>
      {size && (
        <Box
          component="iframe"
          title={title}
          // Static contract HTML: no scripts, no same-origin access.
          sandbox=""
          srcDoc={html}
          sx={{
            position: "absolute",
            top: 0,
            left: Math.max(0, (size.width - PAGE_WIDTH * scale) / 2),
            width: PAGE_WIDTH,
            height: size.height / scale,
            border: 0,
            display: "block",
            transform: `scale(${scale})`,
            transformOrigin: "top left",
          }}
        />
      )}
    </Box>
  );
}

function ContractFrame({ html, title }: { html: string; title: string }) {
  const intl = useIntl();
  const [fullscreen, setFullscreen] = useState(false);
  return (
    <Box>
      <Box
        sx={{
          position: "relative",
          height: { xs: "60vh", sm: "70vh" },
          border: 1,
          borderColor: "divider",
          borderRadius: 2,
          overflow: "hidden",
        }}
      >
        <ScaledFrame html={html} title={title} />
      </Box>
      <Stack direction="row" sx={{ justifyContent: "flex-end", mt: 1 }}>
        <Button size="small" startIcon={<OpenInFullIcon />} onClick={() => setFullscreen(true)}>
          {intl.formatMessage({ id: "contract.read.fullscreen" })}
        </Button>
      </Stack>
      <Dialog fullScreen open={fullscreen} onClose={() => setFullscreen(false)}>
        <Stack
          direction="row"
          sx={{ alignItems: "center", gap: 1, px: 1, py: 0.5, borderBottom: 1, borderColor: "divider" }}
        >
          <IconButton onClick={() => setFullscreen(false)} aria-label={intl.formatMessage({ id: "contract.read.closeFullscreen" })}>
            <CloseIcon />
          </IconButton>
          <Typography variant="subtitle1" sx={{ flex: 1 }}>
            {title}
          </Typography>
        </Stack>
        <Box sx={{ position: "relative", flex: 1 }}>
          <ScaledFrame html={html} title={title} />
        </Box>
      </Dialog>
    </Box>
  );
}

function Row({ label, value, strong, muted }: { label: ReactNode; value: ReactNode; strong?: boolean; muted?: boolean }) {
  return (
    <Stack direction="row" sx={{ justifyContent: "space-between", gap: 2, py: 0.5 }}>
      <Typography variant="body2" color={muted ? "text.secondary" : "text.primary"}>
        {label}
      </Typography>
      <Typography variant="body2" sx={{ fontWeight: strong ? 600 : 400, whiteSpace: "nowrap" }}>
        {value}
      </Typography>
    </Stack>
  );
}

/** Mirrors computeAmounts in the API, for instant feedback; the API result is authoritative. */
function estimate(contract: PublicContract, form: FormState): ContractAmounts {
  const { terms } = contract;
  const service = terms.coverage.priceCents;
  const deposit = Math.round((service * terms.depositPercent) / 100);
  const products: ContractAmounts["products"] = [];
  if (terms.photobook.offered && form.photobookQuantity > 0) {
    products.push({
      description: `Fotolibro (${terms.photobook.description})`,
      quantity: form.photobookQuantity,
      unitCents: terms.photobook.priceCents,
      totalCents: terms.photobook.priceCents * form.photobookQuantity,
    });
  }
  if (terms.prints.offered) {
    for (const line of form.prints) {
      const unit = terms.prints.prices[line.size][line.finish];
      products.push({
        description: `Cuadro ${terms.printFinishLabels[line.finish]} · ${terms.printSizeLabels[line.size]}`,
        quantity: line.quantity,
        unitCents: unit,
        totalCents: unit * line.quantity,
      });
    }
  }
  // Same label as SHIPPING_LABEL in the API (src/contract/terms.ts).
  if (products.length > 0 && terms.shippingCents !== null) {
    products.push({ description: "Envío de productos físicos (por pedido)", quantity: 1, unitCents: terms.shippingCents, totalCents: terms.shippingCents });
  }
  return {
    coverageName: terms.coverage.name,
    serviceCents: service,
    depositCents: deposit,
    balanceCents: service - deposit,
    depositPercent: terms.depositPercent,
    balancePercent: 100 - terms.depositPercent,
    products,
    productsCents: products.reduce((sum, p) => sum + p.totalCents, 0),
    travelCents: terms.travelFeeCents,
  };
}

function AmountsSummary({ amounts, contract, locale }: { amounts: ContractAmounts; contract: PublicContract; locale: string }) {
  const intl = useIntl();
  const t = (id: string, values?: Record<string, string | number>) => intl.formatMessage({ id }, values);
  const money = (cents: number | null) => formatMoney(cents, locale);
  return (
    <Box>
      <Typography variant="overline" color="text.secondary">
        {t("contract.summary.service")}
      </Typography>
      <Row label={amounts.coverageName} value={money(amounts.serviceCents)} strong />
      <Row
        muted
        label={t("contract.summary.deposit", { percent: amounts.depositPercent })}
        value={money(amounts.depositCents)}
      />
      <Row
        muted
        label={t("contract.summary.balance", { percent: amounts.balancePercent })}
        value={money(amounts.balanceCents)}
      />
      {(amounts.products.length > 0 || amounts.travelCents !== null) && <Divider sx={{ my: 1.5 }} />}
      {amounts.products.length > 0 && (
        <>
          <Typography variant="overline" color="text.secondary">
            {t("contract.summary.products")}
          </Typography>
          {amounts.products.map((p) => (
            <Row key={p.description} label={`${p.quantity} × ${p.description}`} value={money(p.totalCents)} />
          ))}
          <Row label={t("contract.summary.productsTotal")} value={money(amounts.productsCents)} strong />
          <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 0.5 }}>
            {t("contract.summary.productsNote", { delivery: contract.terms.productDelivery })}
          </Typography>
        </>
      )}
      {amounts.travelCents !== null && (
        <Row
          label={t("contract.summary.travel", { note: contract.terms.travelNote ?? "" })}
          value={money(amounts.travelCents)}
        />
      )}
    </Box>
  );
}

interface ContractWizardProps {
  token: string;
  contract: PublicContract;
  html: string | null;
}

export function ContractWizard({ token, contract, html }: ContractWizardProps) {
  const intl = useIntl();
  const t = (id: string, values?: Record<string, string | number>) => intl.formatMessage({ id }, values);
  const money = (cents: number | null) => formatMoney(cents, intl.locale);
  const { terms, prefill } = contract;
  const alreadySigned = contract.status === "signed";

  const [step, setStep] = useState(alreadySigned ? 4 : 0);
  const [form, setForm] = useState<FormState>({
    fullName: prefill.fullName ?? "",
    phone: prefill.phone ?? "",
    email: prefill.email ?? "",
    eventType: prefill.eventType ?? "",
    eventDate: prefill.eventDate ?? "",
    venue: prefill.venue ?? "",
    extendedVersion: false,
    photobookQuantity: 0,
    prints: [],
    otherProduct: "",
  });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [review, setReview] = useState<{ html: string; amounts: ContractAmounts } | null>(null);
  const [accepted, setAccepted] = useState(false);
  const [hasSignature, setHasSignature] = useState(false);
  const [botReady, setBotReady] = useState(() => !isTurnstileConfigured());
  const [turnstileReset, setTurnstileReset] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const pad = useRef<SignaturePadHandle>(null);
  const signForm = useRef<HTMLFormElement>(null);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const errorText = (code: string) => {
    const id = `contract.error.${code}`;
    return Object.hasOwn(intl.messages, id) ? t(id) : t("contract.error.generic", { code });
  };

  const toClient = (): ContractClient => ({
    fullName: form.fullName.trim(),
    phone: form.phone.trim(),
    email: form.email.trim(),
    eventType: form.eventType.trim(),
    eventDate: form.eventDate,
    venue: form.venue.trim(),
    extendedVersion: form.extendedVersion,
    photobookQuantity: form.photobookQuantity,
    prints: form.prints,
    otherProduct: form.otherProduct.trim() || null,
  });

  const validate = (): boolean => {
    const next: FieldErrors = {};
    const required = t("contract.form.required");
    if (!form.fullName.trim()) next.fullName = required;
    if (!PHONE_RE.test(form.phone.trim())) next.phone = t("contract.error.invalid_client_phone");
    if (!EMAIL_RE.test(form.email.trim())) next.email = t("contract.error.invalid_client_email");
    if (!form.eventType.trim()) next.eventType = required;
    if (!DATE_RE.test(form.eventDate)) next.eventDate = required;
    if (!form.venue.trim()) next.venue = required;
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const goReview = () => {
    if (!validate()) {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    setError(null);
    startTransition(async () => {
      const result = await previewClientContractAction(token, toClient());
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setReview(result.data);
      setAccepted(false);
      setStep(2);
      window.scrollTo({ top: 0 });
    });
  };

  const sign = () => {
    const signature = pad.current?.toDataUrl();
    if (!signature) return;
    const turnstileToken = signForm.current
      ? (new FormData(signForm.current).get("cf-turnstile-response") as string | null)
      : null;
    setError(null);
    startTransition(async () => {
      const result = await signClientContractAction(token, { client: toClient(), signature, turnstileToken });
      setTurnstileReset((n) => n + 1);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setStep(4);
      window.scrollTo({ top: 0 });
    });
  };

  const downloadPdf = () =>
    startTransition(async () => {
      setError(null);
      const result = await clientContractPdfAction(token);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      window.location.href = result.data;
    });

  const live = estimate(contract, form);
  const printOptions = PRINT_SIZES.flatMap((size) => PRINT_FINISHES.map((finish) => ({ size, finish })));

  return (
    <Shell title={contract.eventTitle}>
      <Stepper activeStep={step} alternativeLabel sx={{ my: 3, "& .MuiStepLabel-label": { fontSize: { xs: "0.7rem", sm: "0.85rem" } } }}>
        {STEPS.map((id) => (
          <Step key={id} completed={step > STEPS.indexOf(id) || (id === "done" && step === 4)}>
            <StepLabel>{t(`contract.step.${id}`)}</StepLabel>
          </Step>
        ))}
      </Stepper>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {errorText(error)}
        </Alert>
      )}

      {/* ------------------------------------------------------------- 1 read */}
      {step === 0 && html && (
        <Stack spacing={2}>
          <Typography variant="body2" color="text.secondary">
            {t("contract.read.intro")}
          </Typography>
          <ContractFrame html={html} title={t("contract.read.frameTitle")} />
          <Stack direction="row" sx={{ justifyContent: "flex-end" }}>
            <Button variant="contained" size="large" onClick={() => setStep(1)}>
              {t("contract.read.next")}
            </Button>
          </Stack>
        </Stack>
      )}

      {/* ---------------------------------------------------------- 2 details */}
      {step === 1 && (
        <Stack spacing={3}>
          <Paper sx={{ p: { xs: 2.5, sm: 3.5 } }}>
            <Typography variant="h6" component="h2" sx={{ mb: 2 }}>
              {t("contract.form.yourData")}
            </Typography>
            <Box sx={{ display: "grid", gap: 2, gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" } }}>
              <TextField
                label={t("contract.form.fullName")}
                value={form.fullName}
                onChange={(e) => set("fullName", e.target.value)}
                error={Boolean(errors.fullName)}
                helperText={errors.fullName}
                autoComplete="name"
                required
                sx={{ gridColumn: { sm: "1 / -1" } }}
                slotProps={{ htmlInput: { maxLength: 120 } }}
              />
              <TextField
                label={t("contract.form.phone")}
                value={form.phone}
                onChange={(e) => set("phone", e.target.value)}
                error={Boolean(errors.phone)}
                helperText={errors.phone}
                autoComplete="tel"
                type="tel"
                required
                slotProps={{ htmlInput: { maxLength: 40 } }}
              />
              <TextField
                label={t("contract.form.email")}
                value={form.email}
                onChange={(e) => set("email", e.target.value)}
                error={Boolean(errors.email)}
                helperText={errors.email}
                autoComplete="email"
                type="email"
                required
                slotProps={{ htmlInput: { maxLength: 254 } }}
              />
              <TextField
                label={t("contract.form.eventType")}
                placeholder={t("contract.form.eventTypePlaceholder")}
                value={form.eventType}
                onChange={(e) => set("eventType", e.target.value)}
                error={Boolean(errors.eventType)}
                helperText={errors.eventType}
                required
                slotProps={{ htmlInput: { maxLength: 80 } }}
              />
              <TextField
                label={t("contract.form.eventDate")}
                type="date"
                value={form.eventDate}
                onChange={(e) => set("eventDate", e.target.value)}
                error={Boolean(errors.eventDate)}
                helperText={errors.eventDate}
                required
                slotProps={{ inputLabel: { shrink: true } }}
              />
              <TextField
                label={t("contract.form.venue")}
                value={form.venue}
                onChange={(e) => set("venue", e.target.value)}
                error={Boolean(errors.venue)}
                helperText={errors.venue}
                required
                multiline
                sx={{ gridColumn: { sm: "1 / -1" } }}
                slotProps={{ htmlInput: { maxLength: 300 } }}
              />
            </Box>
          </Paper>

          <Paper sx={{ p: { xs: 2.5, sm: 3.5 } }}>
            <Typography variant="h6" component="h2">
              {t("contract.form.plan")}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
              {t("contract.form.planHint", { percent: terms.depositPercent })}
            </Typography>
            <Paper variant="outlined" sx={{ px: 2, py: 1.5, borderColor: "primary.main" }}>
              <Typography variant="body1" sx={{ fontWeight: 600 }}>
                {terms.coverage.name} · {money(terms.coverage.priceCents)}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {t(`contract.coverage.${terms.coverage.type}`, { time: terms.coverage.arrivalTime ?? "" })}
              </Typography>
            </Paper>

            <Typography variant="subtitle2" sx={{ mt: 2 }}>
              {t("contract.form.extended")}
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
              {t("contract.form.extendedHint")}
            </Typography>
            <RadioGroup
              row
              value={form.extendedVersion ? "yes" : "no"}
              onChange={(e) => set("extendedVersion", e.target.value === "yes")}
            >
              <FormControlLabel value="yes" control={<Radio />} label={t("contract.yes")} />
              <FormControlLabel value="no" control={<Radio />} label={t("contract.no")} />
            </RadioGroup>
          </Paper>

          {(terms.photobook.offered || terms.prints.offered) && (
            <Paper sx={{ p: { xs: 2.5, sm: 3.5 } }}>
              <Typography variant="h6" component="h2">
                {t("contract.products.title")}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                {t("contract.products.hint", { delivery: terms.productDelivery })}
              </Typography>

              {terms.photobook.offered && (
                <Stack direction={{ xs: "column", sm: "row" }} spacing={2} sx={{ alignItems: { sm: "center" }, mb: 2.5 }}>
                  <Box sx={{ flex: 1 }}>
                    <Typography variant="body1" sx={{ fontWeight: 600 }}>
                      {t("contract.products.photobook")} · {money(terms.photobook.priceCents)}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {terms.photobook.description}
                    </Typography>
                  </Box>
                  <TextField
                    select
                    size="small"
                    label={t("contract.products.quantity")}
                    value={form.photobookQuantity}
                    onChange={(e) => set("photobookQuantity", Number(e.target.value))}
                    sx={{ width: 160 }}
                  >
                    {[0, 1, 2, 3, 4, 5].map((n) => (
                      <MenuItem key={n} value={n}>
                        {n === 0 ? t("contract.products.none") : n}
                      </MenuItem>
                    ))}
                  </TextField>
                </Stack>
              )}

              {terms.prints.offered && (
                <Box>
                  <Typography variant="body1" sx={{ fontWeight: 600, mb: 1 }}>
                    {t("contract.products.prints")}
                  </Typography>
                  <Box sx={{ overflowX: "auto", mb: 1.5 }}>
                    <Box
                      component="table"
                      sx={{
                        borderCollapse: "collapse",
                        width: "100%",
                        minWidth: 420,
                        "& th, & td": { borderBottom: 1, borderColor: "divider", p: 1, textAlign: "left", fontSize: "0.85rem" },
                        "& th": { color: "text.secondary", fontWeight: 500 },
                      }}
                    >
                      <thead>
                        <tr>
                          <th />
                          {PRINT_FINISHES.map((finish) => (
                            <th key={finish}>{terms.printFinishLabels[finish]}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {PRINT_SIZES.map((size) => (
                          <tr key={size}>
                            <th scope="row">{terms.printSizeLabels[size]}</th>
                            {PRINT_FINISHES.map((finish) => (
                              <td key={finish}>{money(terms.prints.prices[size][finish])}</td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </Box>
                  </Box>
                  <Stack spacing={1.5}>
                    {form.prints.map((line, index) => (
                      <Stack key={index} direction="row" spacing={1} sx={{ alignItems: "center" }}>
                        <TextField
                          select
                          size="small"
                          label={t("contract.products.print")}
                          value={`${line.size}:${line.finish}`}
                          onChange={(e) => {
                            const [size, finish] = e.target.value.split(":") as [PrintSize, PrintFinish];
                            set("prints", form.prints.map((p, i) => (i === index ? { ...p, size, finish } : p)));
                          }}
                          sx={{ flex: 1 }}
                        >
                          {printOptions.map(({ size, finish }) => (
                            <MenuItem key={`${size}:${finish}`} value={`${size}:${finish}`}>
                              {terms.printFinishLabels[finish]} · {terms.printSizeLabels[size]} ·{" "}
                              {money(terms.prints.prices[size][finish])}
                            </MenuItem>
                          ))}
                        </TextField>
                        <TextField
                          select
                          size="small"
                          label={t("contract.products.quantity")}
                          value={line.quantity}
                          onChange={(e) =>
                            set("prints", form.prints.map((p, i) => (i === index ? { ...p, quantity: Number(e.target.value) } : p)))
                          }
                          sx={{ width: 96 }}
                        >
                          {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                            <MenuItem key={n} value={n}>
                              {n}
                            </MenuItem>
                          ))}
                        </TextField>
                        <IconButton
                          aria-label={t("contract.products.remove")}
                          onClick={() => set("prints", form.prints.filter((_, i) => i !== index))}
                        >
                          <DeleteOutlineIcon fontSize="small" />
                        </IconButton>
                      </Stack>
                    ))}
                    {form.prints.length < 10 && (
                      <Button
                        startIcon={<AddIcon />}
                        sx={{ alignSelf: "flex-start" }}
                        onClick={() => set("prints", [...form.prints, { size: "medium", finish: "canvas", quantity: 1 }])}
                      >
                        {t("contract.products.addPrint")}
                      </Button>
                    )}
                  </Stack>
                </Box>
              )}

              <TextField
                fullWidth
                size="small"
                label={t("contract.products.other")}
                helperText={t("contract.products.otherHint")}
                value={form.otherProduct}
                onChange={(e) => set("otherProduct", e.target.value)}
                sx={{ mt: 2.5 }}
                slotProps={{ htmlInput: { maxLength: 200 } }}
              />
            </Paper>
          )}

          <Paper sx={{ p: { xs: 2.5, sm: 3.5 } }}>
            <AmountsSummary amounts={live} contract={contract} locale={intl.locale} />
          </Paper>

          <Stack direction="row" sx={{ justifyContent: "space-between" }}>
            <Button color="inherit" onClick={() => setStep(0)} disabled={isPending}>
              {t("contract.back")}
            </Button>
            <Button
              variant="contained"
              size="large"
              onClick={goReview}
              disabled={isPending}
              startIcon={isPending ? <CircularProgress size={16} color="inherit" /> : undefined}
            >
              {t("contract.form.next")}
            </Button>
          </Stack>
        </Stack>
      )}

      {/* ----------------------------------------------------------- 3 review */}
      {step === 2 && review && (
        <Stack spacing={2.5}>
          <Typography variant="body2" color="text.secondary">
            {t("contract.review.intro")}
          </Typography>
          <Paper sx={{ p: { xs: 2.5, sm: 3.5 } }}>
            <AmountsSummary amounts={review.amounts} contract={contract} locale={intl.locale} />
          </Paper>
          <ContractFrame html={review.html} title={t("contract.read.frameTitle")} />
          <FormControlLabel
            control={<Checkbox checked={accepted} onChange={(e) => setAccepted(e.target.checked)} />}
            label={t("contract.review.accept")}
          />
          <Stack direction="row" sx={{ justifyContent: "space-between" }}>
            <Button color="inherit" onClick={() => setStep(1)}>
              {t("contract.review.edit")}
            </Button>
            <Button variant="contained" size="large" disabled={!accepted} onClick={() => setStep(3)}>
              {t("contract.review.next")}
            </Button>
          </Stack>
        </Stack>
      )}

      {/* ------------------------------------------------------------- 4 sign */}
      {step === 3 && (
        <Paper component="form" ref={signForm} onSubmit={(e) => e.preventDefault()} sx={{ p: { xs: 2.5, sm: 3.5 } }}>
          <Typography variant="h6" component="h2" sx={{ mb: 0.5 }}>
            {t("contract.sign.title")}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            {t("contract.sign.text", { name: form.fullName.trim() })}
          </Typography>
          <SignaturePad
            ref={pad}
            label={form.fullName.trim()}
            clearLabel={t("contract.sign.clear")}
            hint={t("contract.sign.hint")}
            disabled={isPending}
            onChange={setHasSignature}
          />
          <Box sx={{ mt: 2 }}>
            <TurnstileWidget action="contract_sign" resetKey={turnstileReset} onReadyChange={setBotReady} />
          </Box>
          <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 2 }}>
            {t("contract.sign.legal")}
          </Typography>
          <Stack direction="row" sx={{ justifyContent: "space-between", mt: 2.5 }}>
            <Button color="inherit" onClick={() => setStep(2)} disabled={isPending}>
              {t("contract.back")}
            </Button>
            <Button
              variant="contained"
              size="large"
              onClick={sign}
              disabled={isPending || !hasSignature || !botReady}
              startIcon={isPending ? <CircularProgress size={16} color="inherit" /> : undefined}
            >
              {t(isPending ? "contract.sign.signing" : "contract.sign.submit")}
            </Button>
          </Stack>
        </Paper>
      )}

      {/* ------------------------------------------------------------- 5 done */}
      {step === 4 && (
        <Paper sx={{ p: { xs: 3, sm: 4.5 }, textAlign: "center" }}>
          <Box sx={{ color: "success.main", mb: 1 }}>
            {alreadySigned ? <DescriptionOutlinedIcon sx={{ fontSize: 44 }} /> : <CheckCircleOutlineIcon sx={{ fontSize: 44 }} />}
          </Box>
          <Typography variant="h5" component="h2" sx={{ mb: 1 }}>
            {t(alreadySigned ? "contract.done.signedTitle" : "contract.done.title")}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3, maxWidth: 480, mx: "auto" }}>
            {t(alreadySigned ? "contract.done.signedText" : "contract.done.text")}
          </Typography>
          <Button
            variant="contained"
            size="large"
            startIcon={isPending ? <CircularProgress size={16} color="inherit" /> : <DownloadIcon />}
            onClick={downloadPdf}
            disabled={isPending}
          >
            {t("contract.done.download")}
          </Button>
        </Paper>
      )}
    </Shell>
  );
}
