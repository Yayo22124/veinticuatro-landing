"use client";

import { useIntl } from "react-intl";
import type { EventLifecycle, EventStatus, UserRole } from "@/lib/admin-api";
import { formatDate } from "@/lib/admin-format";

type Values = Record<string, string | number | null | undefined>;

/** Translation helpers shared by the dashboard client components. */
export function useDashboardIntl() {
  const intl = useIntl();
  const t = (id: string, values?: Values) =>
    intl.formatMessage({ id }, values as Record<string, string | number> | undefined);

  return {
    intl,
    t,
    /** `{prefix}.error.{code}` if it exists, else the given fallback message with `{code}`. */
    error: (prefix: string, code: string, fallbackId = "dash.common.errorWithCode") => {
      const id = `${prefix}.error.${code}`;
      return Object.hasOwn(intl.messages, id) ? t(id) : t(fallbackId, { code });
    },
    date: (value: string | null) => formatDate(value, intl.locale),
    number: (value: number) => intl.formatNumber(value),
    status: (value: EventStatus) => t(`dash.status.${value}`),
    lifecycle: (value: EventLifecycle) => t(`dash.lifecycle.${value}`),
    role: (value: UserRole) => t(`dash.role.${value}`),
    extension: (value: 0 | 6 | 12) => t(`dash.extension.${value}`),
    /** "in N days" / "tomorrow" / "expired". */
    daysLeft: (days: number) => (days >= 1 ? t("dash.common.daysLeft", { days }) : t("dash.common.expired")),
  };
}
