"use client";

import Box, { type BoxProps } from "@mui/material/Box";
import { type CSSProperties, type ReactNode, useCallback, useEffect, useRef, useState } from "react";

/**
 * Scroll motion for the landing, without libraries:
 *  - <Reveal> fades/slides content in once it enters the viewport.
 *  - <ScrollScene> exposes the scroll progress of a block as the CSS variable
 *    --p (0 → 1), so children animate with plain CSS (transform, clip-path).
 *  - <HorizontalGallery> turns vertical scroll into a horizontal pan.
 * Everything is progressive: without JS or with "reduce motion" the content
 * is simply shown in place.
 */

export const MOTION_OK = "@media (prefers-reduced-motion: no-preference)";
export const REDUCED = "@media (prefers-reduced-motion: reduce)";
const EASE = "cubic-bezier(0.2, 0.7, 0.2, 1)";

function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Calls `update` on scroll/resize, at most once per frame. */
function useFrameLoop(update: () => void) {
  useEffect(() => {
    let frame = 0;
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(() => {
        frame = 0;
        update();
      });
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [update]);
}

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

// ------------------------------------------------------------------ Reveal

interface RevealProps extends Omit<BoxProps, "ref"> {
  children: ReactNode;
  /** Seconds. */
  delay?: number;
  /** Starting offset in px. */
  y?: number;
}

export function Reveal({ children, delay = 0, y = 36, sx, ...rest }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (prefersReducedMotion() || !("IntersectionObserver" in window)) {
      el.dataset.in = "true";
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setShown(true);
          observer.disconnect();
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <Box
      ref={ref}
      data-in={shown ? "true" : undefined}
      sx={[
        {
          // Hidden only when scripts run and motion is welcome.
          "@media (scripting: enabled) and (prefers-reduced-motion: no-preference)": {
            "&:not([data-in='true'])": { opacity: 0, transform: `translate3d(0, ${y}px, 0)` },
          },
          transition: `opacity 900ms ${EASE} ${delay}s, transform 1100ms ${EASE} ${delay}s`,
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
      {...rest}
    >
      {children}
    </Box>
  );
}

// -------------------------------------------------------------- ScrollScene

interface ScrollSceneProps extends Omit<BoxProps, "ref"> {
  children: ReactNode;
  /**
   * "sticky": 0 when the block's top reaches the top of the viewport, 1 when
   * its bottom reaches the bottom (for tall blocks with a sticky child).
   * "view": 0 when the block enters from below, 1 when it leaves at the top.
   */
  mode?: "sticky" | "view";
}

export function ScrollScene({ children, mode = "view", ...rest }: ScrollSceneProps) {
  const ref = useRef<HTMLDivElement>(null);
  const update = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const vh = window.innerHeight;
    const p =
      mode === "sticky"
        ? clamp01(-rect.top / Math.max(1, rect.height - vh))
        : clamp01((vh - rect.top) / (vh + rect.height));
    el.style.setProperty("--p", p.toFixed(4));
  }, [mode]);
  useFrameLoop(update);

  return (
    <Box ref={ref} style={{ "--p": 0 } as CSSProperties} {...rest}>
      {children}
    </Box>
  );
}

// --------------------------------------------------------- HorizontalGallery

interface HorizontalGalleryProps {
  /** Fixed content shown above the moving track (title, counter…). */
  header?: ReactNode;
  children: ReactNode;
  label: string;
}

/**
 * Sticky full-height stage whose track moves left as the page scrolls down.
 * Its height is set so the whole track is seen exactly once.
 */
export function HorizontalGallery({ header, children, label }: HorizontalGalleryProps) {
  const outer = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);

  const update = useCallback(() => {
    const el = outer.current;
    const row = track.current;
    if (!el || !row) return;
    if (prefersReducedMotion()) {
      el.style.height = "";
      return;
    }
    const distance = Math.max(0, row.scrollWidth - window.innerWidth);
    const height = `${distance + window.innerHeight}px`;
    if (el.style.height !== height) el.style.height = height;
    el.style.setProperty("--dist", `${distance}px`);
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--p", clamp01(-rect.top / Math.max(1, rect.height - window.innerHeight)).toFixed(4));
  }, []);
  useFrameLoop(update);

  useEffect(() => {
    // Images load after first paint: re-measure when the track changes size.
    const row = track.current;
    if (!row || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => update());
    observer.observe(row);
    return () => observer.disconnect();
  }, [update]);

  return (
    <Box
      ref={outer}
      component="div"
      role="region"
      aria-label={label}
      sx={{ position: "relative", "--p": 0, "--dist": "0px" }}
    >
      <Box
        sx={{
          [MOTION_OK]: { position: "sticky", top: 0, height: "100dvh", overflow: "hidden" },
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: { xs: 3, md: 4 },
          py: { xs: 10, md: 8 },
        }}
      >
        {header}
        <Box
          ref={track}
          sx={{
            display: "flex",
            gap: { xs: 1.5, md: 2.5 },
            px: { xs: 2, sm: 4, md: 8 },
            width: "max-content",
            willChange: "transform",
            [MOTION_OK]: { transform: "translate3d(calc(var(--p) * var(--dist) * -1), 0, 0)" },
            [REDUCED]: { width: "auto", overflowX: "auto", scrollSnapType: "x mandatory", "& > *": { scrollSnapAlign: "start" } },
          }}
        >
          {children}
        </Box>
      </Box>
    </Box>
  );
}

// ---------------------------------------------------------------- Typewriter

interface TypewriterProps {
  text: string;
  /** Seconds before typing starts, once visible. */
  delay?: number;
  /** Milliseconds per character. */
  speed?: number;
  /** Keep the caret blinking after typing ends. */
  keepCaret?: boolean;
  className?: string;
}

/**
 * Types its text once it scrolls into view. The whole text is always in the
 * DOM (SEO, screen readers): the untyped rest is only made transparent, so the
 * layout never jumps. Without JS or with "reduce motion" it shows at once.
 */
export function Typewriter({ text, delay = 0, speed = 55, keepCaret = false, className }: TypewriterProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const [count, setCount] = useState(0);
  const done = count >= text.length;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const typeFrom = (n: number) => {
      setCount(n);
      if (n < text.length) timer = setTimeout(() => typeFrom(n + 1), speed);
    };
    if (prefersReducedMotion() || !("IntersectionObserver" in window)) {
      timer = setTimeout(() => setCount(text.length), 0);
      return () => clearTimeout(timer);
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        timer = setTimeout(() => typeFrom(1), delay * 1000);
      },
      { threshold: 0.6 },
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      clearTimeout(timer);
    };
  }, [text, delay, speed]);

  return (
    <span ref={ref} className={["landing-tw", className].filter(Boolean).join(" ")} data-done={done ? "true" : undefined}>
      {text.slice(0, count)}
      {(!done || keepCaret) && <span className="landing-tw-caret" aria-hidden="true" />}
      <span className="landing-tw-rest">{text.slice(count)}</span>
    </span>
  );
}
