"use client";

import CloseIcon from "@mui/icons-material/Close";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import RefreshIcon from "@mui/icons-material/Refresh";
import Accordion from "@mui/material/Accordion";
import AccordionDetails from "@mui/material/AccordionDetails";
import AccordionSummary from "@mui/material/AccordionSummary";
import Alert from "@mui/material/Alert";
import AppBar from "@mui/material/AppBar";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import Dialog from "@mui/material/Dialog";
import Divider from "@mui/material/Divider";
import FormControlLabel from "@mui/material/FormControlLabel";
import IconButton from "@mui/material/IconButton";
import MenuItem from "@mui/material/MenuItem";
import InputAdornment from "@mui/material/InputAdornment";
import Stack from "@mui/material/Stack";
import Switch from "@mui/material/Switch";
import TextField from "@mui/material/TextField";
import Toolbar from "@mui/material/Toolbar";
import Typography from "@mui/material/Typography";
import { useRouter } from "next/navigation";
import { type ReactNode, useCallback, useEffect, useState, useTransition } from "react";
import { previewContractAction, saveContractTermsAction } from "@/app/dashboard/document-actions";
import {
  COVERAGE_TYPES,
  type ContractStatus,
  type ContractTerms,
  type CoverageType,
  DEFAULT_COVERAGE_PRICES,
  PRINT_FINISHES,
  PRINT_SIZES,
  parsePesos,
  pesosInput,
  TIME_RE,
} from "@/lib/contract-types";
import { useDashboardIntl } from "@/lib/use-dashboard-intl";

function Section({ title, children, hint }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <Box>
      <Typography variant="overline" color="text.secondary" sx={{ letterSpacing: "0.12em" }}>
        {title}
      </Typography>
      {hint && (
        <Typography variant="caption" color="text.secondary" sx={{ display: "block", mb: 1 }}>
          {hint}
        </Typography>
      )}
      <Stack spacing={1.75} sx={{ mt: hint ? 0.5 : 1 }}>
        {children}
      </Stack>
    </Box>
  );
}

/** Peso amount bound to integer cents; keeps the typed text while it is incomplete. */
function MoneyField({
  label,
  cents,
  onChange,
  disabled,
  optional = false,
  size = "small",
}: {
  label: string;
  cents: number | null;
  onChange: (cents: number | null) => void;
  disabled?: boolean;
  optional?: boolean;
  size?: "small" | "medium";
}) {
  const [text, setText] = useState(pesosInput(cents));
  const parsed = text.trim() ? parsePesos(text) : null;
  const invalid = (text.trim() !== "" && parsed === null) || (!optional && text.trim() === "");
  return (
    <TextField
      label={label}
      size={size}
      value={text}
      error={invalid}
      disabled={disabled}
      onChange={(e) => {
        setText(e.target.value);
        const next = e.target.value.trim() ? parsePesos(e.target.value) : null;
        if (next !== null || (optional && !e.target.value.trim())) onChange(next);
      }}
      slotProps={{
        htmlInput: { inputMode: "decimal" },
        input: { startAdornment: <InputAdornment position="start">$</InputAdornment> },
      }}
    />
  );
}

function NumberField({
  label,
  value,
  onChange,
  min = 0,
  max = 100000,
  suffix,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  suffix?: string;
}) {
  return (
    <TextField
      label={label}
      size="small"
      type="number"
      value={value}
      onChange={(e) => {
        const n = Math.round(Number(e.target.value));
        if (Number.isFinite(n)) onChange(Math.max(min, Math.min(max, n)));
      }}
      slotProps={{
        htmlInput: { min, max },
        input: suffix ? { endAdornment: <InputAdornment position="end">{suffix}</InputAdornment> } : undefined,
      }}
      sx={{ flex: 1 }}
    />
  );
}

interface ContractEditorDialogProps {
  eventId: string;
  initialTerms: ContractTerms;
  status: ContractStatus;
  version: number | null;
  onClose: () => void;
}

export function ContractEditorDialog({
  eventId,
  initialTerms,
  status,
  version,
  onClose,
}: ContractEditorDialogProps) {
  const router = useRouter();
  const { t, error: errorText } = useDashboardIntl();
  const [terms, setTerms] = useState<ContractTerms>(initialTerms);
  const [html, setHtml] = useState<string | null>(null);
  const [previewing, setPreviewing] = useState(true);
  const [previewStale, setPreviewStale] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, startSaving] = useTransition();

  const update = (patch: Partial<ContractTerms>) => {
    setTerms((prev) => ({ ...prev, ...patch }));
    setPreviewStale(true);
  };
  const nested = <K extends "coverage" | "photobook" | "prints" | "cloud" | "provider">(key: K, patch: Partial<ContractTerms[K]>) =>
    update({ [key]: { ...terms[key], ...patch } } as Partial<ContractTerms>);

  const loadPreview = useCallback(
    async (current: ContractTerms) => {
      setPreviewing(true);
      const result = await previewContractAction(eventId, current);
      setPreviewing(false);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setHtml(result.data);
      setPreviewStale(false);
    },
    [eventId],
  );

  useEffect(() => {
    // First render of the preview with the saved terms (state only changes in the callback).
    let cancelled = false;
    previewContractAction(eventId, initialTerms).then((result) => {
      if (cancelled) return;
      setPreviewing(false);
      if (result.ok) {
        setHtml(result.data);
        setPreviewStale(false);
      } else {
        setError(result.error);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [eventId, initialTerms]);

  const { coverage } = terms;
  const arrivalMissing = coverage.type === "custom" && !TIME_RE.test(coverage.arrivalTime ?? "");
  const changeCoverageType = (type: CoverageType) =>
    nested("coverage", {
      type,
      arrivalTime: type === "custom" ? (coverage.arrivalTime ?? "") : null,
      // Fixed coverages start from their usual price; the studio can still change it.
      priceCents: type === "custom" ? coverage.priceCents : DEFAULT_COVERAGE_PRICES[type],
    });

  const save = () =>
    startSaving(async () => {
      setError(null);
      const result = await saveContractTermsAction(eventId, terms);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      router.refresh();
      onClose();
    });

  const warning =
    status === "awaiting_client"
      ? t("dash.contract.editor.warnAwaiting")
      : status === "signed"
        ? t("dash.contract.editor.warnSigned", { version: (version ?? 1) + 1 })
        : null;

  return (
    <Dialog open fullScreen onClose={isSaving ? undefined : onClose}>
      <AppBar position="sticky" color="default" elevation={0} sx={{ borderBottom: 1, borderColor: "divider" }}>
        <Toolbar sx={{ gap: 1 }}>
          <IconButton edge="start" onClick={onClose} disabled={isSaving} aria-label={t("dash.common.cancel")}>
            <CloseIcon />
          </IconButton>
          <Typography variant="h6" component="h2" sx={{ flex: 1 }}>
            {t(status === "none" ? "dash.contract.editor.newTitle" : "dash.contract.editor.editTitle")}
          </Typography>
          <Button variant="contained" onClick={save} disabled={isSaving || arrivalMissing}>
            {t(isSaving ? "dash.common.saving" : "dash.contract.editor.save")}
          </Button>
        </Toolbar>
      </AppBar>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", lg: "minmax(380px, 460px) 1fr" },
          minHeight: 0,
          flex: 1,
        }}
      >
        <Box sx={{ p: { xs: 2, sm: 3 }, overflowY: "auto", borderRight: { lg: 1 }, borderColor: { lg: "divider" } }}>
          <Stack spacing={3}>
            {error && (
              <Alert severity="error" onClose={() => setError(null)}>
                {errorText("dash.contract", error)}
              </Alert>
            )}
            {warning && <Alert severity="warning">{warning}</Alert>}

            <Section title={t("dash.contract.editor.general")}>
              <Stack direction="row" spacing={1.5}>
                <TextField
                  label={t("dash.contract.editor.date")}
                  type="date"
                  size="small"
                  value={terms.contractDate}
                  onChange={(e) => e.target.value && update({ contractDate: e.target.value })}
                  slotProps={{ inputLabel: { shrink: true } }}
                  sx={{ flex: 1 }}
                />
                <TextField
                  label={t("dash.contract.editor.place")}
                  size="small"
                  value={terms.place}
                  onChange={(e) => update({ place: e.target.value })}
                  sx={{ flex: 1 }}
                />
              </Stack>
            </Section>

            <Section title={t("dash.contract.editor.coverage")} hint={t("dash.contract.editor.coverageHint")}>
              <TextField
                select
                size="small"
                label={t("dash.contract.editor.coverageType")}
                value={coverage.type}
                onChange={(e) => changeCoverageType(e.target.value as CoverageType)}
              >
                {COVERAGE_TYPES.map((type) => (
                  <MenuItem key={type} value={type}>
                    {t(`dash.contract.coverage.${type}`)}
                  </MenuItem>
                ))}
              </TextField>
              {coverage.type === "custom" && (
                <TextField
                  type="time"
                  size="small"
                  required
                  label={t("dash.contract.editor.arrivalTime")}
                  value={coverage.arrivalTime ?? ""}
                  onChange={(e) => nested("coverage", { arrivalTime: e.target.value })}
                  error={arrivalMissing}
                  helperText={arrivalMissing ? t("dash.contract.error.invalid_arrival_time") : t("dash.contract.editor.arrivalHint")}
                  slotProps={{ inputLabel: { shrink: true }, htmlInput: { step: 300 } }}
                />
              )}
              <Stack direction="row" spacing={1.5}>
                <MoneyField
                  // Remount on type change so the field shows the new default price.
                  key={coverage.type}
                  label={t("dash.contract.editor.price")}
                  cents={coverage.priceCents}
                  onChange={(cents) => cents !== null && nested("coverage", { priceCents: cents })}
                />
                <NumberField
                  label={t("dash.contract.editor.depositPercent")}
                  value={terms.depositPercent}
                  min={0}
                  max={100}
                  suffix="%"
                  onChange={(depositPercent) => update({ depositPercent })}
                />
              </Stack>
            </Section>

            <Divider />

            <Section title={t("dash.contract.editor.products")} hint={t("dash.contract.editor.productsHint")}>
              <FormControlLabel
                control={<Switch checked={terms.photobook.offered} onChange={(e) => nested("photobook", { offered: e.target.checked })} />}
                label={t("dash.contract.editor.photobook")}
              />
              {terms.photobook.offered && (
                <Stack direction="row" spacing={1.5}>
                  <Box sx={{ width: 150 }}>
                    <MoneyField
                      label={t("dash.contract.editor.price")}
                      cents={terms.photobook.priceCents}
                      onChange={(cents) => cents !== null && nested("photobook", { priceCents: cents })}
                    />
                  </Box>
                  <TextField
                    label={t("dash.contract.editor.description")}
                    size="small"
                    value={terms.photobook.description}
                    onChange={(e) => nested("photobook", { description: e.target.value })}
                    sx={{ flex: 1 }}
                  />
                </Stack>
              )}
              <FormControlLabel
                control={<Switch checked={terms.prints.offered} onChange={(e) => nested("prints", { offered: e.target.checked })} />}
                label={t("dash.contract.editor.prints")}
              />
              {terms.prints.offered && (
                <Box sx={{ display: "grid", gridTemplateColumns: "90px repeat(3, 1fr)", gap: 1, alignItems: "center" }}>
                  <span />
                  {PRINT_FINISHES.map((finish) => (
                    <Typography key={finish} variant="caption" color="text.secondary">
                      {t(`contract.finish.${finish}`)}
                    </Typography>
                  ))}
                  {PRINT_SIZES.map((size) => (
                    <Box key={size} sx={{ display: "contents" }}>
                      <Typography variant="caption">{t(`contract.size.${size}`)}</Typography>
                      {PRINT_FINISHES.map((finish) => (
                        <MoneyField
                          key={finish}
                          label=""
                          cents={terms.prints.prices[size][finish]}
                          onChange={(cents) => {
                            if (cents === null) return;
                            const prices = { ...terms.prints.prices, [size]: { ...terms.prints.prices[size], [finish]: cents } };
                            nested("prints", { prices });
                          }}
                        />
                      ))}
                    </Box>
                  ))}
                </Box>
              )}
              <Box sx={{ width: 220 }}>
                <MoneyField
                  label={t("dash.contract.editor.shipping")}
                  cents={terms.shippingCents}
                  optional
                  onChange={(shippingCents) => update({ shippingCents })}
                />
                <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 0.5 }}>
                  {t("dash.contract.editor.shippingHint")}
                </Typography>
              </Box>
              <TextField
                label={t("dash.contract.editor.productDelivery")}
                size="small"
                value={terms.productDelivery}
                onChange={(e) => update({ productDelivery: e.target.value })}
                helperText={t("dash.contract.editor.productDeliveryHint")}
              />
            </Section>

            <Divider />

            <Section title={t("dash.contract.editor.cloud")}>
              <NumberField
                label={t("dash.contract.editor.cloudMonths")}
                value={terms.cloud.monthsIncluded}
                min={1}
                max={60}
                onChange={(monthsIncluded) => nested("cloud", { monthsIncluded })}
              />
              <Stack direction="row" spacing={1.5}>
                <MoneyField
                  label={t("dash.contract.editor.ext", { period: terms.cloud.ext1Period })}
                  cents={terms.cloud.ext1PriceCents}
                  onChange={(cents) => cents !== null && nested("cloud", { ext1PriceCents: cents })}
                />
                <MoneyField
                  label={t("dash.contract.editor.ext", { period: terms.cloud.ext2Period })}
                  cents={terms.cloud.ext2PriceCents}
                  onChange={(cents) => cents !== null && nested("cloud", { ext2PriceCents: cents })}
                />
              </Stack>
            </Section>

            <Section title={t("dash.contract.editor.travel")} hint={t("dash.contract.editor.travelHint")}>
              <Stack direction="row" spacing={1.5}>
                <Box sx={{ width: 150 }}>
                  <MoneyField
                    label={t("dash.contract.editor.amount")}
                    cents={terms.travelFeeCents}
                    optional
                    onChange={(travelFeeCents) => update({ travelFeeCents })}
                  />
                </Box>
                <TextField
                  label={t("dash.contract.editor.travelNote")}
                  size="small"
                  value={terms.travelNote ?? ""}
                  onChange={(e) => update({ travelNote: e.target.value || null })}
                  sx={{ flex: 1 }}
                />
              </Stack>
            </Section>

            <Accordion disableGutters elevation={0} sx={{ bgcolor: "transparent", "&::before": { display: "none" } }}>
              <AccordionSummary expandIcon={<ExpandMoreIcon />} sx={{ px: 0 }}>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  {t("dash.contract.editor.advanced")}
                </Typography>
              </AccordionSummary>
              <AccordionDetails sx={{ px: 0 }}>
                <Stack spacing={1.75}>
                  <TextField
                    label={t("dash.contract.editor.deliveryTime")}
                    size="small"
                    value={terms.deliveryTime}
                    onChange={(e) => update({ deliveryTime: e.target.value })}
                  />
                  <Stack direction="row" spacing={1.5}>
                    <NumberField label={t("dash.contract.editor.photosMin")} value={terms.photosMin} onChange={(photosMin) => update({ photosMin })} />
                    <NumberField label={t("dash.contract.editor.photosMax")} value={terms.photosMax} onChange={(photosMax) => update({ photosMax })} />
                  </Stack>
                  <Stack direction="row" spacing={1.5}>
                    <NumberField
                      label={t("dash.contract.editor.sessionMin")}
                      value={terms.sessionPhotosMin}
                      onChange={(sessionPhotosMin) => update({ sessionPhotosMin })}
                    />
                    <NumberField
                      label={t("dash.contract.editor.sessionMax")}
                      value={terms.sessionPhotosMax}
                      onChange={(sessionPhotosMax) => update({ sessionPhotosMax })}
                    />
                  </Stack>
                  <Stack direction="row" spacing={1.5}>
                    <NumberField
                      label={t("dash.contract.editor.videoMinutes")}
                      value={terms.videoMinutesMin}
                      onChange={(videoMinutesMin) => update({ videoMinutesMin })}
                    />
                    <NumberField label={t("dash.contract.editor.changesMax")} value={terms.changesMax} onChange={(changesMax) => update({ changesMax })} />
                  </Stack>
                  <TextField
                    label={t("dash.contract.editor.changesPeriod")}
                    size="small"
                    value={terms.changesPeriod}
                    onChange={(e) => update({ changesPeriod: e.target.value })}
                  />
                  <Stack direction="row" spacing={1.5}>
                    <NumberField
                      label={t("dash.contract.editor.depositDays")}
                      value={terms.depositDaysBefore}
                      onChange={(depositDaysBefore) => update({ depositDaysBefore })}
                    />
                    <NumberField
                      label={t("dash.contract.editor.itineraryDays")}
                      value={terms.itineraryDaysBefore}
                      onChange={(itineraryDaysBefore) => update({ itineraryDaysBefore })}
                    />
                  </Stack>
                  <NumberField
                    label={t("dash.contract.editor.graceDays")}
                    value={terms.cloud.graceDays}
                    onChange={(graceDays) => nested("cloud", { graceDays })}
                  />
                  <TextField
                    label={t("dash.contract.editor.representative")}
                    size="small"
                    value={terms.provider.representative}
                    onChange={(e) => nested("provider", { representative: e.target.value })}
                  />
                  <TextField
                    label={t("dash.contract.editor.phone")}
                    size="small"
                    value={terms.provider.phone}
                    onChange={(e) => nested("provider", { phone: e.target.value })}
                  />
                  <Stack direction="row" spacing={1.5}>
                    <TextField
                      label={t("dash.contract.editor.videoLead")}
                      size="small"
                      value={terms.provider.videoLead}
                      onChange={(e) => nested("provider", { videoLead: e.target.value })}
                      sx={{ flex: 1 }}
                    />
                    <TextField
                      label={t("dash.contract.editor.photoLead")}
                      size="small"
                      value={terms.provider.photoLead}
                      onChange={(e) => nested("provider", { photoLead: e.target.value })}
                      sx={{ flex: 1 }}
                    />
                  </Stack>
                </Stack>
              </AccordionDetails>
            </Accordion>
          </Stack>
        </Box>

        <Box sx={{ display: "flex", flexDirection: "column", bgcolor: "action.hover", minHeight: { xs: 600, lg: 0 } }}>
          <Stack direction="row" sx={{ px: 2, py: 1, alignItems: "center", gap: 1, borderBottom: 1, borderColor: "divider" }}>
            <Typography variant="body2" color="text.secondary" sx={{ flex: 1 }}>
              {t(previewStale ? "dash.contract.editor.previewStale" : "dash.contract.editor.preview")}
            </Typography>
            <Button
              size="small"
              startIcon={previewing ? <CircularProgress size={14} /> : <RefreshIcon fontSize="small" />}
              disabled={previewing}
              onClick={() => loadPreview(terms)}
            >
              {t("dash.contract.editor.refreshPreview")}
            </Button>
          </Stack>
          {html ? (
            <Box
              component="iframe"
              title={t("dash.contract.editor.preview")}
              // No scripts, no same-origin: the contract is static HTML.
              sandbox=""
              srcDoc={html}
              sx={{ flex: 1, width: "100%", border: 0, bgcolor: "#fff", minHeight: 560 }}
            />
          ) : (
            <Box sx={{ flex: 1, display: "grid", placeItems: "center" }}>
              <CircularProgress size={28} />
            </Box>
          )}
        </Box>
      </Box>
    </Dialog>
  );
}
