"use client";

import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutlined";
import DownloadIcon from "@mui/icons-material/Download";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Divider from "@mui/material/Divider";
import IconButton from "@mui/material/IconButton";
import InputAdornment from "@mui/material/InputAdornment";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import TextField from "@mui/material/TextField";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import { useRouter } from "next/navigation";
import { type ReactNode, useState, useTransition } from "react";
import type { ActionResult } from "@/app/dashboard/actions";
import {
  contractPdfUrlAction,
  deleteDocumentAction,
  discardContractAction,
  documentUrlAction,
  rotateContractLinkAction,
} from "@/app/dashboard/document-actions";
import { ContractEditorDialog } from "@/components/dashboard/documents/ContractEditorDialog";
import { DocumentDialog } from "@/components/dashboard/documents/DocumentDialog";
import { StudioSignDialog } from "@/components/dashboard/documents/StudioSignDialog";
import type { AdminEvent } from "@/lib/admin-api";
import { formatStorage } from "@/lib/admin-format";
import {
  type ContractOverview,
  type ContractStatus,
  type ContractTerms,
  type DocumentKind,
  type EventContract,
  type EventDocument,
  formatMoney,
  type PackageId,
  type PaymentType,
} from "@/lib/contract-types";
import { useDashboardIntl } from "@/lib/use-dashboard-intl";

export interface EventDocumentsData {
  documents: EventDocument[];
  contract: ContractOverview;
  defaults: ContractTerms;
}

const STATUS_COLORS: Record<ContractStatus, "default" | "info" | "warning" | "success"> = {
  none: "default",
  draft: "info",
  awaiting_client: "warning",
  signed: "success",
  uploaded_physical: "success",
};

const DEFAULT_PACKAGE_NAMES: Record<PackageId, string> = {
  full: "Cobertura completa (desde maquillaje)",
  from_ceremony: "Desde la misa (sin maquillaje)",
};

/** wa.me wants digits only; 10-digit Mexican numbers get the country code. */
function whatsappUrl(text: string, phone: string | null): string {
  const digits = phone?.replace(/\D/g, "") ?? "";
  const target = digits.length === 10 ? `52${digits}` : digits.length >= 11 ? digits : "";
  return `https://wa.me/${target}?text=${encodeURIComponent(text)}`;
}

function SummaryRow({ label, value, strong }: { label: string; value: ReactNode; strong?: boolean }) {
  return (
    <Stack direction="row" sx={{ justifyContent: "space-between", gap: 2, py: 0.5 }}>
      <Typography variant="body2" color="text.secondary">
        {label}
      </Typography>
      <Typography variant="body2" sx={{ fontWeight: strong ? 600 : 400, textAlign: "right" }}>
        {value}
      </Typography>
    </Stack>
  );
}

interface EventDocumentsProps {
  event: AdminEvent;
  data: EventDocumentsData | null;
  loadError: string | null;
}

export function EventDocuments({ event, data, loadError }: EventDocumentsProps) {
  const router = useRouter();
  const { t, error: errorText, date, intl } = useDashboardIntl();
  const [message, setMessage] = useState<{ severity: "error" | "success" | "info"; text: string } | null>(null);
  const [editingContract, setEditingContract] = useState(false);
  const [signing, setSigning] = useState(false);
  const [docDialog, setDocDialog] = useState<
    { kind: DocumentKind; document?: EventDocument; paymentType?: PaymentType } | null
  >(null);
  const [isPending, startTransition] = useTransition();
  const money = (cents: number | null | undefined) => formatMoney(cents, intl.locale);

  if (!data) {
    return <Alert severity="error">{t("dash.docs.loadFailed", { code: loadError ?? "unknown" })}</Alert>;
  }

  const { documents, contract, defaults } = data;
  const current = contract.current;
  const packageNames = current?.packageNames ?? contract.history[0]?.packageNames ?? DEFAULT_PACKAGE_NAMES;
  const signedContract: EventContract | null =
    current?.status === "signed" ? current : (contract.history.find((c) => c.status === "signed") ?? null);
  const receipts = documents.filter((d) => d.kind === "payment_receipt");
  const otherDocs = documents.filter((d) => d.kind !== "payment_receipt");

  const fail = (code: string) => setMessage({ severity: "error", text: errorText("dash.contract", code) });

  /** Opens a signed URL; the tab is opened before awaiting so popup blockers allow it. */
  const openUrl = (load: () => Promise<ActionResult<string>>, download: boolean) => {
    const tab = download ? null : window.open("about:blank", "_blank");
    startTransition(async () => {
      const result = await load();
      if (!result.ok) {
        tab?.close();
        fail(result.error);
        return;
      }
      if (tab) {
        tab.opener = null;
        tab.location.href = result.data;
      } else {
        window.location.href = result.data;
      }
    });
  };

  const run = (action: () => Promise<{ ok: true } | { ok: false; error: string }>, success?: string) =>
    startTransition(async () => {
      const result = await action();
      if (!result.ok) {
        fail(result.error);
        return;
      }
      if (success) setMessage({ severity: "success", text: success });
      router.refresh();
    });

  const copyLink = async (link: string) => {
    try {
      await navigator.clipboard.writeText(link);
      setMessage({ severity: "success", text: t("dash.contract.link.copied") });
    } catch {
      setMessage({ severity: "info", text: link });
    }
  };

  const removeDocument = (doc: EventDocument) => {
    if (!window.confirm(t("dash.docs.confirmDelete", { name: doc.fileName }))) return;
    run(() => deleteDocumentAction(event.id, doc.id));
  };

  // ------------------------------------------------------------ payments
  const paid: Record<PaymentType, number> = { deposit: 0, balance: 0, products: 0, other: 0 };
  for (const receipt of receipts) paid[receipt.paymentType ?? "other"] += receipt.amountCents ?? 0;
  const paidTotal = paid.deposit + paid.balance + paid.products + paid.other;
  const amounts = signedContract?.amounts ?? null;
  const dueTotal = amounts
    ? (amounts.serviceCents ?? 0) + amounts.productsCents + (amounts.travelCents ?? 0)
    : null;

  // ------------------------------------------------------------ contract card
  const status = contract.status;
  const statusChip = (
    <Chip size="small" variant="outlined" color={STATUS_COLORS[status]} label={t(`dash.contract.status.${status}`)} />
  );

  const contractActions = (): ReactNode => {
    if (!current) {
      return (
        <Button variant="contained" onClick={() => setEditingContract(true)}>
          {t("dash.contract.create")}
        </Button>
      );
    }
    const pdfButton = current.status !== "draft" && (
      <Button
        startIcon={<DownloadIcon fontSize="small" />}
        disabled={isPending}
        onClick={() => openUrl(() => contractPdfUrlAction(event.id), true)}
      >
        {t(current.status === "signed" ? "dash.contract.downloadSigned" : "dash.contract.downloadBase")}
      </Button>
    );
    return (
      <Stack direction="row" sx={{ gap: 1, flexWrap: "wrap" }}>
        {current.status === "draft" && (
          <Button variant="contained" onClick={() => setSigning(true)} disabled={isPending}>
            {t("dash.contract.signStudio")}
          </Button>
        )}
        {pdfButton}
        <Button variant="outlined" onClick={() => setEditingContract(true)} disabled={isPending}>
          {t(current.status === "signed" ? "dash.contract.newVersion" : "dash.contract.edit")}
        </Button>
        {current.status !== "signed" && (
          <Button
            color="error"
            disabled={isPending}
            onClick={() => {
              if (window.confirm(t("dash.contract.confirmDiscard"))) run(() => discardContractAction(event.id));
            }}
          >
            {t("dash.contract.discard")}
          </Button>
        )}
      </Stack>
    );
  };

  const shareText = (link: string) => t("dash.contract.link.whatsappText", { title: event.title, link });

  return (
    <Stack spacing={3}>
      {message && (
        <Alert severity={message.severity} onClose={() => setMessage(null)} sx={{ wordBreak: "break-all" }}>
          {message.text}
        </Alert>
      )}

      {/* ----------------------------------------------------- digital contract */}
      <Paper elevation={0} sx={{ p: 3 }}>
        <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "flex-start", gap: 2, flexWrap: "wrap" }}>
          <div>
            <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
              <Typography variant="h6" component="h2">
                {t("dash.contract.title")}
              </Typography>
              {statusChip}
              {current && <Chip size="small" label={`v${current.version}`} />}
            </Stack>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, maxWidth: 640 }}>
              {t(`dash.contract.statusText.${status}`)}
            </Typography>
          </div>
          {contractActions()}
        </Stack>

        {current?.status === "awaiting_client" && current.link && (
          <Box sx={{ mt: 2.5 }}>
            <TextField
              fullWidth
              size="small"
              label={t("dash.contract.link.label")}
              value={current.link}
              slotProps={{
                htmlInput: { readOnly: true },
                input: {
                  endAdornment: (
                    <InputAdornment position="end">
                      <Tooltip title={t("dash.contract.link.copy")}>
                        <IconButton size="small" onClick={() => copyLink(current.link!)} aria-label={t("dash.contract.link.copy")}>
                          <ContentCopyIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </InputAdornment>
                  ),
                },
              }}
            />
            <Stack direction="row" sx={{ mt: 1, gap: 1, flexWrap: "wrap" }}>
              <Button
                size="small"
                startIcon={<WhatsAppIcon fontSize="small" />}
                component="a"
                href={whatsappUrl(shareText(current.link), event.clientPhone)}
                target="_blank"
                rel="noopener noreferrer"
              >
                {t("dash.contract.link.whatsapp")}
              </Button>
              <Button
                size="small"
                color="inherit"
                disabled={isPending}
                onClick={() => {
                  if (window.confirm(t("dash.contract.link.confirmRotate")))
                    run(() => rotateContractLinkAction(event.id), t("dash.contract.link.rotated"));
                }}
              >
                {t("dash.contract.link.rotate")}
              </Button>
            </Stack>
          </Box>
        )}

        {current?.status === "draft" && current.link === null && current.version > 1 && (
          <Alert severity="info" sx={{ mt: 2 }}>
            {t("dash.contract.newVersionNotice")}
          </Alert>
        )}

        {(current?.providerSignedAt || current?.clientSignedAt) && (
          <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 2 }}>
            {[
              current.providerSignedAt && t("dash.contract.signedByStudio", { date: date(current.providerSignedAt) }),
              current.clientSignedAt && t("dash.contract.signedByClient", { date: date(current.clientSignedAt) }),
            ]
              .filter(Boolean)
              .join(" · ")}
          </Typography>
        )}

        {contract.history.length > 0 && (
          <Box sx={{ mt: 2.5 }}>
            <Typography variant="overline" color="text.secondary">
              {t("dash.contract.history")}
            </Typography>
            {contract.history.map((old) => (
              <Stack key={old.id} direction="row" sx={{ alignItems: "center", gap: 1, py: 0.5 }}>
                <Typography variant="body2" sx={{ flex: 1 }}>
                  {t("dash.contract.historyRow", {
                    version: old.version,
                    status: t(`dash.contract.status.${old.status}`),
                    date: date(old.clientSignedAt ?? old.updatedAt),
                  })}
                </Typography>
                {old.status !== "draft" && (
                  <Button
                    size="small"
                    startIcon={<DownloadIcon fontSize="small" />}
                    disabled={isPending}
                    onClick={() => openUrl(() => contractPdfUrlAction(event.id, old.id), true)}
                  >
                    PDF
                  </Button>
                )}
              </Stack>
            ))}
          </Box>
        )}
      </Paper>

      {/* ------------------------------------------------ summary and payments */}
      <Paper elevation={0} sx={{ p: 3 }}>
        <Typography variant="h6" component="h2">
          {t("dash.summary.title")}
        </Typography>
        {!signedContract && (
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            {t("dash.summary.empty")}
          </Typography>
        )}

        <Box
          sx={{
            mt: 2,
            display: "grid",
            gap: 3,
            gridTemplateColumns: { xs: "1fr", md: signedContract ? "1fr 1fr" : "1fr" },
          }}
        >
          {signedContract?.client && amounts && (
            <Box>
              <Typography variant="overline" color="text.secondary">
                {t("dash.summary.order", { version: signedContract.version })}
              </Typography>
              <SummaryRow label={t("dash.summary.client")} value={signedContract.client.fullName} />
              <SummaryRow
                label={t("dash.summary.contact")}
                value={`${signedContract.client.phone} · ${signedContract.client.email}`}
              />
              <SummaryRow
                label={t("dash.summary.event")}
                value={`${signedContract.client.eventType} · ${date(signedContract.client.eventDate)}`}
              />
              <SummaryRow label={t("dash.summary.venue")} value={signedContract.client.venue} />
              <Divider sx={{ my: 1 }} />
              <SummaryRow label={t("dash.summary.plan")} value={amounts.packageName ?? "—"} />
              <SummaryRow
                label={t("dash.summary.extended")}
                value={t(signedContract.client.extendedVersion ? "dash.common.yes" : "dash.common.no")}
              />
              <SummaryRow label={t("dash.summary.service")} value={money(amounts.serviceCents)} strong />
              <SummaryRow
                label={t("dash.summary.deposit", { percent: amounts.depositPercent })}
                value={money(amounts.depositCents)}
              />
              <SummaryRow
                label={t("dash.summary.balance", { percent: amounts.balancePercent })}
                value={money(amounts.balanceCents)}
              />
              {amounts.products.map((product) => (
                <SummaryRow
                  key={product.description}
                  label={`${product.quantity} × ${product.description}`}
                  value={money(product.totalCents)}
                />
              ))}
              {signedContract.client.otherProduct && (
                <SummaryRow label={signedContract.client.otherProduct} value={t("dash.summary.toQuote")} />
              )}
              {amounts.productsCents > 0 && (
                <SummaryRow label={t("dash.summary.products")} value={money(amounts.productsCents)} strong />
              )}
              {amounts.travelCents !== null && (
                <SummaryRow label={t("dash.summary.travel")} value={money(amounts.travelCents)} />
              )}
            </Box>
          )}

          <Box>
            <Typography variant="overline" color="text.secondary">
              {t("dash.summary.payments")}
            </Typography>
            {(["deposit", "balance", "products", "other"] as const).map((type) => {
              const due =
                !amounts
                  ? null
                  : type === "deposit"
                    ? amounts.depositCents
                    : type === "balance"
                      ? amounts.balanceCents
                      : type === "products"
                        ? amounts.productsCents || null
                        : amounts.travelCents;
              if (due === null && paid[type] === 0) return null;
              return (
                <SummaryRow
                  key={type}
                  label={t(`dash.docs.paymentType.${type}`)}
                  value={
                    due === null
                      ? money(paid[type])
                      : t("dash.summary.paidOf", { paid: money(paid[type]), due: money(due) })
                  }
                />
              );
            })}
            <Divider sx={{ my: 1 }} />
            <SummaryRow label={t("dash.summary.paidTotal")} value={money(paidTotal)} strong />
            {dueTotal !== null && (
              <SummaryRow
                label={t("dash.summary.pending")}
                value={money(Math.max(0, dueTotal - paidTotal))}
                strong
              />
            )}
            {amounts && amounts.productsCents > 0 && (
              <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 1 }}>
                {t("dash.summary.productsNote")}
              </Typography>
            )}
          </Box>
        </Box>
      </Paper>

      {/* ------------------------------------------------------------ receipts */}
      <DocumentsTable
        title={t("dash.docs.receipts")}
        emptyText={t("dash.docs.receiptsEmpty")}
        addLabel={t("dash.docs.addReceipt")}
        onAdd={() =>
          setDocDialog({
            kind: "payment_receipt",
            paymentType: paid.deposit === 0 ? "deposit" : paid.balance === 0 ? "balance" : "products",
          })
        }
        documents={receipts}
        showPayment
        busy={isPending}
        onView={(doc) => openUrl(() => documentUrlAction(doc.id, false), false)}
        onDownload={(doc) => openUrl(() => documentUrlAction(doc.id, true), true)}
        onEdit={(doc) => setDocDialog({ kind: doc.kind, document: doc })}
        onDelete={removeDocument}
      />

      {/* ------------------------------------------- physical contract + others */}
      <DocumentsTable
        title={t("dash.docs.physical")}
        emptyText={t("dash.docs.physicalEmpty")}
        addLabel={t("dash.docs.addPhysical")}
        onAdd={() => setDocDialog({ kind: "physical_contract" })}
        secondaryAdd={{ label: t("dash.docs.addOther"), onClick: () => setDocDialog({ kind: "other" }) }}
        documents={otherDocs}
        busy={isPending}
        onView={(doc) => openUrl(() => documentUrlAction(doc.id, false), false)}
        onDownload={(doc) => openUrl(() => documentUrlAction(doc.id, true), true)}
        onEdit={(doc) => setDocDialog({ kind: doc.kind, document: doc })}
        onDelete={removeDocument}
      />

      {editingContract && (
        <ContractEditorDialog
          eventId={event.id}
          initialTerms={current?.terms ?? signedContract?.terms ?? defaults}
          status={current?.status ?? "none"}
          version={current?.version ?? null}
          packageNames={packageNames}
          onClose={() => setEditingContract(false)}
        />
      )}
      {signing && current && (
        <StudioSignDialog
          eventId={event.id}
          representative={current.terms.provider.representative}
          onClose={() => setSigning(false)}
        />
      )}
      {docDialog && (
        <DocumentDialog
          eventId={event.id}
          kind={docDialog.kind}
          document={docDialog.document}
          defaultPaymentType={docDialog.paymentType}
          onClose={() => setDocDialog(null)}
        />
      )}
    </Stack>
  );
}

interface DocumentsTableProps {
  title: string;
  emptyText: string;
  addLabel: string;
  onAdd: () => void;
  secondaryAdd?: { label: string; onClick: () => void };
  documents: EventDocument[];
  showPayment?: boolean;
  busy: boolean;
  onView: (doc: EventDocument) => void;
  onDownload: (doc: EventDocument) => void;
  onEdit: (doc: EventDocument) => void;
  onDelete: (doc: EventDocument) => void;
}

function DocumentsTable({
  title,
  emptyText,
  addLabel,
  onAdd,
  secondaryAdd,
  documents,
  showPayment = false,
  busy,
  onView,
  onDownload,
  onEdit,
  onDelete,
}: DocumentsTableProps) {
  const { t, date, intl } = useDashboardIntl();
  return (
    <Paper elevation={0} sx={{ p: 3 }}>
      <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "center", gap: 1, flexWrap: "wrap", mb: 1.5 }}>
        <Typography variant="h6" component="h2">
          {title}
        </Typography>
        <Stack direction="row" spacing={1}>
          {secondaryAdd && (
            <Button color="inherit" onClick={secondaryAdd.onClick} disabled={busy}>
              {secondaryAdd.label}
            </Button>
          )}
          <Button variant="outlined" onClick={onAdd} disabled={busy}>
            {addLabel}
          </Button>
        </Stack>
      </Stack>
      {documents.length === 0 ? (
        <Typography variant="body2" color="text.secondary">
          {emptyText}
        </Typography>
      ) : (
        <TableContainer>
          <Table size="small" aria-label={title}>
            <TableHead>
              <TableRow>
                <TableCell>{t("dash.docs.col.date")}</TableCell>
                <TableCell>{t(showPayment ? "dash.docs.col.type" : "dash.docs.col.kind")}</TableCell>
                {showPayment && <TableCell align="right">{t("dash.docs.col.amount")}</TableCell>}
                <TableCell>{t("dash.docs.col.file")}</TableCell>
                <TableCell align="right" />
              </TableRow>
            </TableHead>
            <TableBody>
              {documents.map((doc) => (
                <TableRow key={doc.id} hover>
                  <TableCell sx={{ whiteSpace: "nowrap" }}>{date(doc.paidAt ?? doc.createdAt)}</TableCell>
                  <TableCell>
                    {showPayment ? t(`dash.docs.paymentType.${doc.paymentType ?? "other"}`) : t(`dash.docs.kind.${doc.kind}`)}
                    {doc.note && (
                      <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
                        {doc.note}
                      </Typography>
                    )}
                  </TableCell>
                  {showPayment && (
                    <TableCell align="right" sx={{ whiteSpace: "nowrap" }}>
                      {formatMoney(doc.amountCents, intl.locale)}
                    </TableCell>
                  )}
                  <TableCell>
                    <Typography variant="body2" noWrap sx={{ maxWidth: 260 }}>
                      {doc.fileName}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {formatStorage(doc.sizeBytes)}
                    </Typography>
                  </TableCell>
                  <TableCell align="right" sx={{ whiteSpace: "nowrap" }}>
                    <Tooltip title={t("dash.docs.view")}>
                      <IconButton size="small" onClick={() => onView(doc)} disabled={busy} aria-label={t("dash.docs.view")}>
                        <VisibilityOutlinedIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title={t("dash.docs.download")}>
                      <IconButton size="small" onClick={() => onDownload(doc)} disabled={busy} aria-label={t("dash.docs.download")}>
                        <DownloadIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title={t("dash.docs.edit")}>
                      <IconButton size="small" onClick={() => onEdit(doc)} disabled={busy} aria-label={t("dash.docs.edit")}>
                        <EditOutlinedIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title={t("dash.docs.delete")}>
                      <IconButton size="small" onClick={() => onDelete(doc)} disabled={busy} aria-label={t("dash.docs.delete")}>
                        <DeleteOutlineIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Paper>
  );
}
