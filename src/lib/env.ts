import "server-only";
import { z } from "zod";
import { pinSchema, slugSchema } from "@/lib/validation";

const requiredString = (name: string) =>
  z.string().trim().min(1, `${name} is required`);

const serverEnvSchema = z.object({
  R2_ACCOUNT_ID: requiredString("R2_ACCOUNT_ID").regex(
    /^[a-zA-Z0-9_-]+$/,
    "R2_ACCOUNT_ID contains invalid characters",
  ),
  R2_ACCESS_KEY_ID: requiredString("R2_ACCESS_KEY_ID"),
  R2_SECRET_ACCESS_KEY: requiredString("R2_SECRET_ACCESS_KEY"),
  R2_BUCKET_NAME: z.string().trim().min(3, "R2_BUCKET_NAME is required"),
  AUTH_SECRET: z
    .string()
    .min(32, "AUTH_SECRET must be at least 32 characters long"),
  GALLERY_PINS: z
    .string()
    .transform((raw, ctx) => {
      try {
        return JSON.parse(raw) as unknown;
      } catch {
        ctx.addIssue({
          code: "custom",
          message: "GALLERY_PINS does not contain valid JSON",
        });
        return z.NEVER;
      }
    })
    .pipe(z.record(slugSchema, pinSchema)),
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

let cachedEnv: ServerEnv | undefined;

export function getServerEnv(): ServerEnv {
  if (cachedEnv) {
    return cachedEnv;
  }

  const parsed = serverEnvSchema.safeParse(process.env);

  if (!parsed.success) {
    throw new Error(
      `Invalid server environment configuration:\n${z.prettifyError(parsed.error)}`,
    );
  }

  cachedEnv = parsed.data;
  return cachedEnv;
}
