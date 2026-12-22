"use client";

import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from "react";

export interface SignaturePadHandle {
  /** PNG data URL of the signature, or null when the pad is empty. */
  toDataUrl: () => string | null;
  clear: () => void;
}

interface SignaturePadProps {
  label: string;
  clearLabel: string;
  hint?: string;
  disabled?: boolean;
  onChange?: (hasSignature: boolean) => void;
}

const HEIGHT = 190;
const INK = "#141414";

/**
 * Hand-drawn signature (mouse, pen or finger). Always dark ink on white: the
 * image is printed on the contract PDF, whatever the site theme is.
 */
export const SignaturePad = forwardRef<SignaturePadHandle, SignaturePadProps>(function SignaturePad(
  { label, clearLabel, hint, disabled = false, onChange },
  ref,
) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const last = useRef<{ x: number; y: number } | null>(null);
  const strokes = useRef(0);
  const [hasInk, setHasInk] = useState(false);

  const setInk = useCallback(
    (value: boolean) => {
      setHasInk(value);
      onChange?.(value);
    },
    [onChange],
  );

  // Match the backing store to the CSS size (sharp lines on retina screens).
  const resize = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const width = canvas.clientWidth;
    if (canvas.width === Math.round(width * ratio)) return;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(HEIGHT * ratio);
    const ctx = canvas.getContext("2d")!;
    ctx.scale(ratio, ratio);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    strokes.current = 0;
    setInk(false);
  }, [setInk]);

  useEffect(() => {
    resize();
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, [resize]);

  const point = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const start = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (disabled) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drawing.current = true;
    last.current = point(e);
    // A tap leaves a dot.
    const ctx = e.currentTarget.getContext("2d")!;
    ctx.beginPath();
    ctx.arc(last.current.x, last.current.y, 1.2, 0, Math.PI * 2);
    ctx.fillStyle = INK;
    ctx.fill();
  };

  const move = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawing.current || !last.current) return;
    const ctx = e.currentTarget.getContext("2d")!;
    const next = point(e);
    ctx.beginPath();
    ctx.moveTo(last.current.x, last.current.y);
    ctx.lineTo(next.x, next.y);
    ctx.stroke();
    last.current = next;
  };

  const end = () => {
    if (!drawing.current) return;
    drawing.current = false;
    last.current = null;
    strokes.current += 1;
    if (!hasInk) setInk(true);
  };

  const clear = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.getContext("2d")!.clearRect(0, 0, canvas.width, canvas.height);
    strokes.current = 0;
    setInk(false);
  }, [setInk]);

  useImperativeHandle(
    ref,
    () => ({
      toDataUrl: () => (strokes.current > 0 && canvasRef.current ? canvasRef.current.toDataURL("image/png") : null),
      clear,
    }),
    [clear],
  );

  return (
    <Box>
      <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "baseline", mb: 1 }}>
        <Typography variant="body2" sx={{ fontWeight: 600 }}>
          {label}
        </Typography>
        <Button size="small" color="inherit" onClick={clear} disabled={disabled || !hasInk}>
          {clearLabel}
        </Button>
      </Stack>
      <Box
        sx={{
          position: "relative",
          borderRadius: 2,
          border: "1px dashed",
          borderColor: "divider",
          bgcolor: "#fff",
          overflow: "hidden",
        }}
      >
        <Box
          component="canvas"
          ref={canvasRef}
          aria-label={label}
          role="img"
          onPointerDown={start}
          onPointerMove={move}
          onPointerUp={end}
          onPointerCancel={end}
          onPointerLeave={end}
          sx={{
            display: "block",
            width: "100%",
            height: HEIGHT,
            touchAction: "none",
            cursor: disabled ? "not-allowed" : "crosshair",
          }}
        />
        <Box
          aria-hidden
          sx={{
            position: "absolute",
            left: 24,
            right: 24,
            bottom: 42,
            borderBottom: "1px solid #c9c9c9",
            pointerEvents: "none",
          }}
        />
      </Box>
      {hint && (
        <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 0.75 }}>
          {hint}
        </Typography>
      )}
    </Box>
  );
});
