import { z } from "zod";

export const PIN_LENGTH = 4;

export const slugSchema = z
  .string()
  .trim()
  .min(1)
  .max(120)
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "Slugs must use lowercase letters, numbers, and hyphens",
  );

export const pinSchema = z
  .string()
  .trim()
  .regex(
    new RegExp(`^\\d{${PIN_LENGTH}}$`),
    `PINs must be exactly ${PIN_LENGTH} digits`,
  );

export const r2KeySchema = z
  .string()
  .min(1)
  .max(1024)
  .refine(
    (value) =>
      !value.includes("..") &&
      !value.startsWith("/") &&
      !/[\\\r\n\0]/.test(value),
    "Invalid object key",
  );
