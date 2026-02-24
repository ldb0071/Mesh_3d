import { motion } from "framer-motion";
import type { ModelId } from "../services/huggingface";

interface DownloadPanelProps {
  meshBlob: Blob | null;
  meshFormat: "glb" | "obj";
  modelUsed: ModelId | null;
  onReset: () => void;
  onSave?: () => void;
  saveStatus?: "idle" | "saving" | "saved";
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function DownloadPanel({
  meshBlob,
  meshFormat,
  modelUsed,
  onReset,
  onSave,
  saveStatus = "idle",
}: DownloadPanelProps) {
  if (!meshBlob) return null;

  const handleDownload = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(meshBlob);
    a.download = `mesh.${meshFormat}`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const modelLabel = modelUsed === "trellis" ? "TRELLIS" : "TripoSR";

  return (
    <motion.div
      className="glass rounded-2xl p-6"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-medium text-white">Mesh ready</p>
          <p className="mt-1 text-xs text-white/60">
            {formatBytes(meshBlob.size)} · {meshFormat.toUpperCase()} · {modelLabel}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleDownload}
            className="rounded-lg bg-gradient-to-r from-cyan-500 to-violet-500 px-4 py-2.5 text-sm font-medium text-white transition hover:opacity-90"
          >
            Download {meshFormat.toUpperCase()}
          </button>
          {onSave && (
            <button
              type="button"
              onClick={onSave}
              disabled={saveStatus === "saving"}
              className="rounded-lg bg-white/10 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-white/20 disabled:opacity-50"
            >
              {saveStatus === "saving" ? "Saving…" : saveStatus === "saved" ? "Saved!" : "Save to library"}
            </button>
          )}
          <button
            type="button"
            onClick={onReset}
            className="rounded-lg bg-white/10 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-white/20"
          >
            New conversion
          </button>
        </div>
      </div>
    </motion.div>
  );
}
