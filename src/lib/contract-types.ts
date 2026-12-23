/**
 * Shapes returned by veinticuatro-api for event documents and contracts.
 * Shared by server code and client components (no server-only imports).
 */

export type DocumentKind = "payment_receipt" | "physical_contract" | "other";
export type PaymentType = "deposit" | "balance" | "products" | "other";

export interface EventDocument {
  id: string;
  kind: DocumentKind;
  paymentType: PaymentType | null;
  amountCents: number | null;
  /** YYYY-MM-DD */
  paidAt: string | null;
  note: string | null;
  fileName: string;
  contentType: string | null;
  sizeBytes: number;
  createdAt: string;
  updatedAt: string;
}

export const COVERAGE_TYPES = ["full", "from_ceremony", "custom"] as const;
export type CoverageType = (typeof COVERAGE_TYPES)[number];
/** Default price per fixed coverage (the custom one keeps whatever was set). */
export const DEFAULT_COVERAGE_PRICES: Record<Exclude<CoverageType, "custom">, number> = {
  full: 450_000,
  from_ceremony: 400_000,
};
export const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

export interface ContractCoverage {
  type: CoverageType;
  /** HH:MM, only for "custom". */
  arrivalTime: string | null;
  priceCents: number;
}
export const PRINT_SIZES = ["small", "medium", "large"] as const;
export type PrintSize = (typeof PRINT_SIZES)[number];
export const PRINT_FINISHES = ["canvas", "ingles", "mariaLuisa"] as const;
export type PrintFinish = (typeof PRINT_FINISHES)[number];

export interface ContractTerms {
  contractDate: string;
  place: string;
  coverage: ContractCoverage;
  depositPercent: number;
  depositDaysBefore: number;
  itineraryDaysBefore: number;
  deliveryTime: string;
  photosMin: number;
  photosMax: number;
  videoMinutesMin: number;
  sessionPhotosMin: number;
  sessionPhotosMax: number;
  changesMax: number;
  changesPeriod: string;
  photobook: { offered: boolean; priceCents: number; description: string };
  prints: { offered: boolean; prices: Record<PrintSize, Record<PrintFinish, number>> };
  productDelivery: string;
  /** Shipping once per order of physical products; null = none (older contracts). */
  shippingCents: number | null;
  travelFeeCents: number | null;
  travelNote: string | null;
  cloud: {
    monthsIncluded: number;
    gbReference: string;
    ext1Period: string;
    ext1PriceCents: number;
    ext2Period: string;
    ext2PriceCents: number;
    graceDays: number;
  };
  provider: { name: string; representative: string; phone: string; videoLead: string; photoLead: string };
}

export interface ContractPrintLine {
  size: PrintSize;
  finish: PrintFinish;
  quantity: number;
}

export interface ContractClient {
  fullName: string;
  phone: string;
  email: string;
  eventType: string;
  eventDate: string;
  venue: string;
  extendedVersion: boolean;
  photobookQuantity: number;
  prints: ContractPrintLine[];
  otherProduct: string | null;
}

export interface ContractAmounts {
  coverageName: string;
  serviceCents: number;
  depositCents: number;
  balanceCents: number;
  depositPercent: number;
  balancePercent: number;
  products: { description: string; quantity: number; unitCents: number; totalCents: number }[];
  productsCents: number;
  travelCents: number | null;
}

export type StoredContractStatus = "draft" | "awaiting_client" | "signed";
export type ContractStatus = "none" | StoredContractStatus | "uploaded_physical";

export interface EventContract {
  id: string;
  version: number;
  status: StoredContractStatus;
  terms: ContractTerms;
  client: ContractClient | null;
  amounts: ContractAmounts;
  providerSignedAt: string | null;
  clientSignedAt: string | null;
  clientIp: string | null;
  hasPdf: boolean;
  pdfSha256: string | null;
  /** Client link (only while the contract is current and has one). */
  link: string | null;
  supersededAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ContractOverview {
  status: ContractStatus;
  hasPhysicalCopy: boolean;
  current: EventContract | null;
  history: EventContract[];
}

/** What GET /api/internal/contracts/:token returns to the client page. */
export interface PublicContract {
  status: "updating" | "awaiting_client" | "signed";
  version: number;
  eventTitle: string;
  clientSignedAt: string | null;
  terms: {
    coverage: ContractCoverage & { name: string };
    depositPercent: number;
    photobook: ContractTerms["photobook"];
    prints: ContractTerms["prints"];
    printSizeLabels: Record<PrintSize, string>;
    printFinishLabels: Record<PrintFinish, string>;
    productDelivery: string;
    shippingCents: number | null;
    travelFeeCents: number | null;
    travelNote: string | null;
  };
  prefill: {
    fullName: string | null;
    email: string | null;
    phone: string | null;
    eventType: string | null;
    eventDate: string | null;
    venue: string | null;
  };
  client: ContractClient | null;
  amounts: ContractAmounts;
}

/** "$4,500.00 MXN" style amounts, from integer cents. */
export function formatMoney(cents: number | null | undefined, locale = "es"): string {
  if (cents === null || cents === undefined) return "—";
  return new Intl.NumberFormat(locale === "en" ? "en-US" : "es-MX", {
    style: "currency",
    currency: "MXN",
    currencyDisplay: "narrowSymbol",
    minimumFractionDigits: 2,
  }).format(cents / 100);
}

/** Pesos typed by a person ("4500", "4,500.50") → integer cents, or null if invalid. */
export function parsePesos(value: string): number | null {
  const clean = value.replace(/[$,\s]/g, "");
  if (!clean) return null;
  if (!/^\d+(\.\d{1,2})?$/.test(clean)) return null;
  return Math.round(Number(clean) * 100);
}

export function pesosInput(cents: number | null | undefined): string {
  if (cents === null || cents === undefined) return "";
  return cents % 100 === 0 ? String(cents / 100) : (cents / 100).toFixed(2);
}
