"use client";

import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogContentText from "@mui/material/DialogContentText";
import DialogTitle from "@mui/material/DialogTitle";
import LinearProgress from "@mui/material/LinearProgress";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { confirmMetadataCleanAction, type MetadataTarget, metadataTargetsAction } from "@/app/dashboard/actions";
import { formatStorage } from "@/lib/admin-format";
import { stripMetadata } from "@/lib/strip-metadata";
import { useDashboardIntl } from "@/lib/use-dashboard-intl";

const CONCURRENCY = 3;

interface Progress {
  total: number;
  processed: number;
  cleaned: number;
  alreadyClean: number;
  failed: string[];
  savedBytes: number;
}

const EMPTY: Progress = { total: 0, processed: 0, cleaned: 0, alreadyClean: 0, failed: [], savedBytes: 0 };

/**
 * Cleans one original in place: download, strip (lossless), check the result
 * still decodes with the same size, upload to the same key.
 * Returns the bytes saved, or null when the file was already clean.
 */
async function cleanOne(target: MetadataTarget): Promise<number | null> {
  const response = await fetch(target.getUrl, { cache: "no-store" });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const original = await response.blob();
  const { blob, changed } = await stripMetadata(original);
  if (!changed) return null;

  // Safety net before overwriting: the cleaned file must decode to the same size.
  const bitmap = await createImageBitmap(blob, { imageOrientation: "from-image" });
  const sameSize =
    target.width === null || target.height === null || (bitmap.width === target.width && bitmap.height === target.height);
  bitmap.close();
  if (!sameSize) throw new Error("size_mismatch");

  const put = await fetch(target.putUrl, {
    method: "PUT",
    headers: { "Content-Type": target.contentType || original.type || "application/octet-stream" },
    body: blob,
  });
  if (!put.ok) throw new Error(`HTTP ${put.status}`);
  return original.size - blob.size;
}

export function MetadataCleaner({ eventId, photoCount }: { eventId: string; photoCount: number }) {
  const router = useRouter();
  const { t, intl } = useDashboardIntl();
  const number = (n: number) => intl.formatNumber(n);
  const [confirming, setConfirming] = useState(false);
  const [running, setRunning] = useState(false);
  const [progress, setProgress] = useState<Progress | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!running) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [running]);

  const run = async () => {
    setConfirming(false);
    setRunning(true);
    setError(null);
    setProgress(EMPTY);
    try {
      let offset: number | null = 0;
      while (offset !== null) {
        const page = await metadataTargetsAction(eventId, offset);
        if (!page.ok) {
          setError(t("dash.metadata.failed", { code: page.error }));
          return;
        }
        setProgress((p) => ({ ...(p ?? EMPTY), total: page.data.total }));

        const changedIds: string[] = [];
        let index = 0;
        const items = page.data.items;
        await Promise.all(
          Array.from({ length: Math.min(CONCURRENCY, items.length) }, async () => {
            while (index < items.length) {
              const target = items[index++]!;
              try {
                const saved = await cleanOne(target);
                if (saved !== null) changedIds.push(target.id);
                setProgress((p) => {
                  const prev = p ?? EMPTY;
                  return saved === null
                    ? { ...prev, processed: prev.processed + 1, alreadyClean: prev.alreadyClean + 1 }
                    : { ...prev, processed: prev.processed + 1, cleaned: prev.cleaned + 1, savedBytes: prev.savedBytes + saved };
                });
              } catch {
                setProgress((p) => {
                  const prev = p ?? EMPTY;
                  return { ...prev, processed: prev.processed + 1, failed: [...prev.failed, target.fileName] };
                });
              }
            }
          }),
        );

        if (changedIds.length > 0) {
          const confirmed = await confirmMetadataCleanAction(eventId, changedIds);
          if (!confirmed.ok) {
            setError(t("dash.metadata.failed", { code: confirmed.error }));
            return;
          }
        }
        offset = page.data.nextOffset;
      }
    } catch (err) {
      setError(t("dash.metadata.failed", { code: err instanceof Error ? err.message : "unexpected" }));
    } finally {
      setRunning(false);
      router.refresh();
    }
  };

  const percent = progress && progress.total > 0 ? (progress.processed / progress.total) * 100 : 0;
  const finished = progress !== null && !running;

  return (
    <Paper elevation={0} sx={{ p: 3 }}>
      <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 1 }}>
        <div>
          <Typography variant="h6" component="h2">
            {t("dash.metadata.title")}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {t("dash.metadata.text")}
          </Typography>
        </div>
        <Button variant="outlined" disabled={running || photoCount === 0} onClick={() => setConfirming(true)}>
          {t(running ? "dash.metadata.running" : "dash.metadata.button")}
        </Button>
      </Stack>

      {progress && (
        <Stack spacing={1} sx={{ mt: 2 }}>
          {running && <LinearProgress variant={progress.total ? "determinate" : "indeterminate"} value={percent} />}
          <Typography variant="body2" color="text.secondary">
            {t("dash.metadata.progress", {
              processed: number(progress.processed),
              total: number(progress.total),
              cleaned: number(progress.cleaned),
              alreadyClean: number(progress.alreadyClean),
              failed: number(progress.failed.length),
            })}
          </Typography>
          {finished && !error && progress.failed.length === 0 && (
            <Alert severity="success">
              {t("dash.metadata.done", { saved: formatStorage(Math.max(0, progress.savedBytes)) })}
            </Alert>
          )}
          {finished && progress.failed.length > 0 && (
            <Alert severity="warning">
              {t("dash.metadata.someFailed", { files: progress.failed.slice(0, 10).join(", ") })}
            </Alert>
          )}
        </Stack>
      )}
      {error && (
        <Alert severity="error" sx={{ mt: 2 }}>
          {error}
        </Alert>
      )}

      <Dialog open={confirming} onClose={() => setConfirming(false)} maxWidth="xs">
        <DialogTitle>{t("dash.metadata.confirmTitle")}</DialogTitle>
        <DialogContent>
          <DialogContentText>{t("dash.metadata.confirmText", { count: number(photoCount) })}</DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirming(false)}>{t("dash.common.cancel")}</Button>
          <Button variant="contained" onClick={run}>
            {t("dash.metadata.button")}
          </Button>
        </DialogActions>
      </Dialog>
    </Paper>
  );
}
