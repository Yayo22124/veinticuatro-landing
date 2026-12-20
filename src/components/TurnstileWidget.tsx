"use client";

import Box from "@mui/material/Box";
import { useEffect, useRef } from "react";

const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "";
const SCRIPT_SRC = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

interface TurnstileApi {
  render: (container: HTMLElement, options: Record<string, unknown>) => string;
  reset: (widgetId: string) => void;
  remove: (widgetId: string) => void;
}

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

let scriptPromise: Promise<TurnstileApi> | null = null;

function loadTurnstile(): Promise<TurnstileApi> {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  scriptPromise ??= new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = SCRIPT_SRC;
    script.async = true;
    script.defer = true;
    script.onload = () => (window.turnstile ? resolve(window.turnstile) : reject(new Error("turnstile_missing")));
    script.onerror = () => {
      scriptPromise = null;
      reject(new Error("turnstile_load_failed"));
    };
    document.head.appendChild(script);
  });
  return scriptPromise;
}

export const isTurnstileConfigured = () => SITE_KEY.length > 0;

interface TurnstileWidgetProps {
  /** Must match the action checked on the server. */
  action: string;
  /** Change it after every submit: tokens are single-use. */
  resetKey?: unknown;
  /** Reports whether a fresh token is available. */
  onReadyChange?: (ready: boolean) => void;
}

/**
 * Cloudflare Turnstile in "interaction-only" mode: invisible for most people,
 * it only shows a checkbox when Cloudflare needs one. Renders inside the form,
 * so the token is posted as `cf-turnstile-response`. No-op without a site key.
 */
export function TurnstileWidget({ action, resetKey, onReadyChange }: TurnstileWidgetProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<string | null>(null);
  const onReadyRef = useRef(onReadyChange);

  useEffect(() => {
    onReadyRef.current = onReadyChange;
  });

  useEffect(() => {
    if (!SITE_KEY || !containerRef.current) return;
    let cancelled = false;
    const container = containerRef.current;

    loadTurnstile()
      .then((turnstile) => {
        if (cancelled || widgetIdRef.current) return;
        widgetIdRef.current = turnstile.render(container, {
          sitekey: SITE_KEY,
          action,
          appearance: "interaction-only",
          theme: "light",
          size: "flexible",
          language: "auto",
          callback: () => onReadyRef.current?.(true),
          "expired-callback": () => onReadyRef.current?.(false),
          "error-callback": () => {
            onReadyRef.current?.(false);
            // Let Turnstile retry on its own.
            return false;
          },
        });
      })
      .catch(() => onReadyRef.current?.(false));

    return () => {
      cancelled = true;
      if (widgetIdRef.current) {
        window.turnstile?.remove(widgetIdRef.current);
        widgetIdRef.current = null;
      }
    };
  }, [action]);

  // Tokens are single-use: get a new one after each server response.
  useEffect(() => {
    if (resetKey === undefined || !widgetIdRef.current) return;
    onReadyRef.current?.(false);
    window.turnstile?.reset(widgetIdRef.current);
  }, [resetKey]);

  if (!SITE_KEY) return null;
  return <Box ref={containerRef} sx={{ width: "100%", "&:empty": { display: "none" } }} />;
}
