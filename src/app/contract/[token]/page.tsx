import type { Metadata } from "next";
import { ContractUnavailable, ContractWizard } from "@/components/contract/ContractWizard";
import { getServerIntl } from "@/i18n/server";
import { internalApiFetch, isInternalApiConfigured } from "@/lib/api";
import type { PublicContract } from "@/lib/contract-types";

// The client's signature waits for the final PDF to be rendered.
export const maxDuration = 60;

export async function generateMetadata(): Promise<Metadata> {
  const intl = await getServerIntl();
  return {
    title: intl.formatMessage({ id: "contract.meta.title" }),
    robots: { index: false, follow: false },
  };
}

async function loadContract(token: string): Promise<{ contract: PublicContract; html: string | null } | null> {
  if (!/^[A-Za-z0-9_-]{20,100}$/.test(token) || !isInternalApiConfigured()) return null;
  try {
    const res = await internalApiFetch(`/api/internal/contracts/${token}`, { signal: AbortSignal.timeout(15_000) });
    if (!res.ok) return null;
    return (await res.json()) as { contract: PublicContract; html: string | null };
  } catch {
    return null;
  }
}

export default async function ContractPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const data = await loadContract(token);
  if (!data) return <ContractUnavailable reason="not_found" />;
  if (data.contract.status === "updating") return <ContractUnavailable reason="updating" title={data.contract.eventTitle} />;
  return <ContractWizard token={token} contract={data.contract} html={data.html} />;
}
