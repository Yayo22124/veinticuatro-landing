"use client";

import CloudUploadOutlinedIcon from "@mui/icons-material/CloudUploadOutlined";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import LinearProgress from "@mui/material/LinearProgress";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { useRouter } from "next/navigation";
import { type DragEvent, useCallback, useEffect, useRef, useState } from "react";
import {
  confirmAssetsAction,
  type ConfirmItem,
  requestUploadUrlsAction,
  type UploadFileSpec,
} from "@/app/dashboard/actions";
import { formatStorage } from "@/lib/admin-format";
import { canGeneratePreview, generateWebpPreview, type WebpPreview } from "@/lib/webp-preview";

const CHUNK_SIZE = 10;
const PREVIEW_CONCURRENCY = 2;
const UPLOAD_CONCURRENCY = 3;
const VIDEO_OR_ZIP_RE = /\.(mp4|mov|m4v|webm|zip)$/i;

type ItemStatus = "pending" | "preview" | "uploading" | "confirming" | "done" | "error";

interface UploadItem {
  id: string;
  file: File;
  status: ItemStatus;
  progress: number;
  note?: string;
}

const STATUS_TEXT: Record<ItemStatus, string> = {
  pending: "En cola",
  preview: "Generando WebP…",
  uploading: "Subiendo…",
  confirming: "Registrando…",
  done: "Listo",
  error: "Error",
};

const ERROR_TEXT: Record<string, string> = {
  quota_exceeded: "Se excede la cuota de almacenamiento del evento.",
  event_not_found: "El evento ya no existe.",
  original_not_uploaded: "El archivo no llegó a R2.",
  preview_not_uploaded: "El WebP no llegó a R2.",
};

/** Runs `worker` over `items` with at most `limit` in flight. */
async function runPool<T>(items: T[], limit: number, worker: (item: T) => Promise<void>) {
  let index = 0;
  const runners = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (index < items.length) {
      const item = items[index++]!;
      await worker(item);
    }
  });
  await Promise.all(runners);
}

function putWithProgress(url: string, body: Blob, contentType: string, onProgress: (loaded: number) => void) {
  return new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", url);
    xhr.setRequestHeader("Content-Type", contentType);
    xhr.upload.onprogress = (e) => onProgress(e.loaded);
    xhr.onload = () => (xhr.status >= 200 && xhr.status < 300 ? resolve() : reject(new Error(`HTTP ${xhr.status}`)));
    xhr.onerror = () => reject(new Error("network_error (¿CORS del bucket?)"));
    xhr.send(body);
  });
}

export function BatchUploader({ eventId, remainingBytes }: { eventId: string; remainingBytes: number }) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [items, setItems] = useState<UploadItem[]>([]);
  const [running, setRunning] = useState(false);
  const [globalError, setGlobalError] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);

  const update = useCallback((id: string, patch: Partial<UploadItem>) => {
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  }, []);

  useEffect(() => {
    if (!running) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [running]);

  const addFiles = (files: FileList | File[]) => {
    const next = Array.from(files)
      .filter((file) => file.size > 0 && !file.name.startsWith("."))
      .map((file) => ({ id: crypto.randomUUID(), file, status: "pending" as const, progress: 0 }));
    setItems((prev) => [...prev.filter((i) => i.status !== "done"), ...next]);
    setGlobalError(null);
  };

  const processChunk = async (chunk: UploadItem[]) => {
    // 1) WebP previews (photos only), in the browser.
    const previews = new Map<string, WebpPreview>();
    await runPool(chunk, PREVIEW_CONCURRENCY, async (item) => {
      if (VIDEO_OR_ZIP_RE.test(item.file.name) || !canGeneratePreview(item.file)) return;
      update(item.id, { status: "preview" });
      try {
        previews.set(item.id, await generateWebpPreview(item.file));
      } catch {
        update(item.id, { note: "No se pudo generar el WebP: el archivo se sube sin vista previa y no aparecerá en la galería." });
      }
    });

    // 2) Presigned URLs from the API.
    const specs: UploadFileSpec[] = chunk.map((item) => ({
      name: item.file.name,
      size: item.file.size,
      contentType: item.file.type || "application/octet-stream",
      previewSize: previews.get(item.id)?.blob.size ?? null,
    }));
    const urls = await requestUploadUrlsAction(eventId, specs);
    if (!urls.ok) {
      chunk.forEach((item) => update(item.id, { status: "error", note: ERROR_TEXT[urls.error] ?? urls.error }));
      if (urls.error === "quota_exceeded") throw new Error(ERROR_TEXT.quota_exceeded);
      return;
    }

    // 3) Direct PUT to R2 (original + WebP).
    const confirmItems: (ConfirmItem & { itemId: string })[] = [];
    await runPool(
      chunk.map((item, i) => ({ item, target: urls.data[i]! })),
      UPLOAD_CONCURRENCY,
      async ({ item, target }) => {
        const preview = previews.get(item.id);
        const total = item.file.size + (preview?.blob.size ?? 0);
        update(item.id, { status: "uploading", progress: 0 });
        try {
          await putWithProgress(target.originalUrl, item.file, specs[chunk.indexOf(item)]!.contentType, (loaded) =>
            update(item.id, { progress: (loaded / total) * 100 }),
          );
          if (preview && target.previewUrl) {
            await putWithProgress(target.previewUrl, preview.blob, "image/webp", (loaded) =>
              update(item.id, { progress: ((item.file.size + loaded) / total) * 100 }),
            );
          }
          confirmItems.push({
            itemId: item.id,
            originalKey: target.originalKey,
            previewKey: preview && target.previewKey ? target.previewKey : null,
            width: preview?.sourceWidth,
            height: preview?.sourceHeight,
          });
          update(item.id, { status: "confirming", progress: 100 });
        } catch (err) {
          update(item.id, { status: "error", note: err instanceof Error ? err.message : "upload_failed" });
        }
      },
    );

    // 4) Register in D1 (sizes are read from R2 by the API).
    if (confirmItems.length === 0) return;
    const confirmed = await confirmAssetsAction(
      eventId,
      confirmItems.map(({ originalKey, previewKey, width, height }) => ({ originalKey, previewKey, width, height })),
    );
    if (!confirmed.ok) {
      confirmItems.forEach((c) => update(c.itemId, { status: "error", note: confirmed.error }));
      return;
    }
    const failedByKey = new Map(confirmed.data.failed.map((f) => [f.originalKey, f.error]));
    confirmItems.forEach((c) => {
      const error = failedByKey.get(c.originalKey);
      update(c.itemId, error ? { status: "error", note: ERROR_TEXT[error] ?? error } : { status: "done" });
    });
  };

  const start = async () => {
    const queue = items.filter((i) => i.status === "pending" || i.status === "error");
    if (queue.length === 0) return;
    setRunning(true);
    setGlobalError(null);
    try {
      for (let i = 0; i < queue.length; i += CHUNK_SIZE) {
        await processChunk(queue.slice(i, i + CHUNK_SIZE));
      }
    } catch (err) {
      setGlobalError(err instanceof Error ? err.message : "Error inesperado");
    } finally {
      setRunning(false);
      router.refresh();
    }
  };

  const queuedBytes = items
    .filter((i) => i.status === "pending" || i.status === "error")
    .reduce((sum, i) => sum + i.file.size, 0);
  const doneCount = items.filter((i) => i.status === "done").length;

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (!running && e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
  };

  return (
    <Paper elevation={0} sx={{ p: 3 }}>
      <Typography variant="h6" component="h2" sx={{ mb: 2 }}>
        Subir archivos
      </Typography>

      <Box
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={onDrop}
        onClick={() => !running && inputRef.current?.click()}
        sx={{
          border: "2px dashed",
          borderColor: dragOver ? "primary.main" : "divider",
          borderRadius: 2,
          p: 4,
          textAlign: "center",
          cursor: running ? "default" : "pointer",
          transition: "border-color 120ms",
        }}
      >
        <CloudUploadOutlinedIcon color="action" />
        <Typography variant="body2" sx={{ mt: 1 }}>
          Arrastra fotos, videos o un ZIP, o haz clic para elegir.
        </Typography>
        <Typography variant="caption" color="text.secondary">
          Las fotos se convierten a WebP (máx. 2048 px) en tu navegador antes de subir. Disponible:{" "}
          {formatStorage(Math.max(0, remainingBytes))}
        </Typography>
        <input
          ref={inputRef}
          type="file"
          multiple
          hidden
          accept="image/*,video/*,.zip,.heic,.heif"
          onChange={(e) => {
            if (e.target.files) addFiles(e.target.files);
            e.target.value = "";
          }}
        />
      </Box>

      {globalError && (
        <Alert severity="error" sx={{ mt: 2 }}>
          {globalError}
        </Alert>
      )}
      {queuedBytes > remainingBytes && (
        <Alert severity="warning" sx={{ mt: 2 }}>
          Los archivos en cola ({formatStorage(queuedBytes)}) superan el espacio disponible.
        </Alert>
      )}

      {items.length > 0 && (
        <>
          <Stack direction="row" spacing={2} sx={{ mt: 2, alignItems: "center", justifyContent: "space-between" }}>
            <Typography variant="body2" color="text.secondary">
              {items.length} archivos · {doneCount} listos
            </Typography>
            <Stack direction="row" spacing={1}>
              <Button size="small" color="inherit" disabled={running} onClick={() => setItems([])}>
                Limpiar
              </Button>
              <Button
                size="small"
                variant="contained"
                disabled={running || !items.some((i) => i.status === "pending" || i.status === "error")}
                onClick={start}
              >
                {running ? "Subiendo…" : "Subir"}
              </Button>
            </Stack>
          </Stack>

          <Stack spacing={1} sx={{ mt: 2, maxHeight: 360, overflowY: "auto" }}>
            {items.map((item) => (
              <Box key={item.id}>
                <Stack direction="row" spacing={1} sx={{ justifyContent: "space-between" }}>
                  <Typography variant="body2" noWrap sx={{ minWidth: 0 }}>
                    {item.file.name}
                  </Typography>
                  <Typography
                    variant="caption"
                    color={item.status === "error" ? "error" : item.status === "done" ? "success.main" : "text.secondary"}
                    sx={{ flexShrink: 0 }}
                  >
                    {formatStorage(item.file.size)} · {STATUS_TEXT[item.status]}
                  </Typography>
                </Stack>
                {(item.status === "uploading" || item.status === "confirming") && (
                  <LinearProgress variant="determinate" value={item.progress} sx={{ height: 3, borderRadius: 2 }} />
                )}
                {item.note && (
                  <Typography variant="caption" color={item.status === "error" ? "error" : "warning.main"}>
                    {item.note}
                  </Typography>
                )}
              </Box>
            ))}
          </Stack>
        </>
      )}
    </Paper>
  );
}
