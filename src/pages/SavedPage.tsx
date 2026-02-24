import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { ThreeDViewer } from "../components/ThreeDViewer";
import {
  getSavedResults,
  deleteSavedResult,
  getMeshBlobUrl,
  type SavedResult,
} from "../utils/savedResults";

function formatDate(ts: number) {
  return new Date(ts).toLocaleString();
}

function formatBytes(base64: string): string {
  const bytes = (base64.length * 3) / 4;
  if (bytes < 1024) return `${Math.round(bytes)} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function SavedPage() {
  const [results, setResults] = useState<SavedResult[]>([]);
  const [selected, setSelected] = useState<SavedResult | null>(null);
  const [blobUrl, setBlobUrl] = useState<string | null>(null);

  useEffect(() => {
    setResults(getSavedResults());
  }, []);

  useEffect(() => {
    if (!selected) {
      if (blobUrl) URL.revokeObjectURL(blobUrl);
      setBlobUrl(null);
      return;
    }
    const url = getMeshBlobUrl(selected);
    setBlobUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [selected]);

  const handleDelete = (id: string) => {
    deleteSavedResult(id);
    setResults(getSavedResults());
    if (selected?.id === id) setSelected(null);
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 md:px-6">
      <motion.h1
        className="mb-8 text-2xl font-bold gradient-text"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        Saved Results
      </motion.h1>

      {results.length === 0 ? (
        <motion.div
          className="glass rounded-2xl p-12 text-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <p className="text-white/60">No saved meshes yet.</p>
          <p className="mt-2 text-sm text-white/40">
            Convert an image to 3D and click &quot;Save&quot; to store it here.
          </p>
        </motion.div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="space-y-3">
            {results.map((r) => (
              <motion.div
                key={r.id}
                className={`glass cursor-pointer rounded-xl p-4 transition ${
                  selected?.id === r.id
                    ? "ring-2 ring-cyan-500/50"
                    : "hover:bg-white/10"
                }`}
                onClick={() => setSelected(r)}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-white/90">
                      {r.modelUsed} · {r.format.toUpperCase()}
                    </p>
                    <p className="text-xs text-white/50">
                      {formatDate(r.createdAt)} · {formatBytes(r.meshBase64)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(r.id);
                    }}
                    className="rounded-lg px-3 py-1.5 text-sm text-red-400 hover:bg-red-500/20"
                  >
                    Delete
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
          <div className="lg:sticky lg:top-24">
            {selected && blobUrl ? (
              <motion.div
                className="space-y-4"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                <ThreeDViewer meshUrl={blobUrl} format={selected.format} />
                <a
                  href={blobUrl}
                  download={`mesh.${selected.format}`}
                  className="block rounded-lg bg-gradient-to-r from-cyan-500 to-violet-500 px-4 py-2.5 text-center text-sm font-medium text-white hover:opacity-90"
                >
                  Download {selected.format.toUpperCase()}
                </a>
              </motion.div>
            ) : (
              <div className="flex aspect-video items-center justify-center rounded-2xl border border-dashed border-white/20 bg-white/5">
                <p className="text-white/50">Select a mesh to preview</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
