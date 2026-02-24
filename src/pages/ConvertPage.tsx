import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import { HeroHeader } from "../components/HeroHeader";
import { ImageUpload } from "../components/ImageUpload";
import { SettingsPanel } from "../components/SettingsPanel";
import { ProcessingStatus } from "../components/ProcessingStatus";
import { ThreeDViewer } from "../components/ThreeDViewer";
import { DownloadPanel } from "../components/DownloadPanel";
import { useImageTo3D } from "../hooks/useImageTo3D";
import { addSavedResult } from "../utils/savedResults";
import type { ModelId } from "../services/huggingface";

const HF_TOKEN_KEY = "hf_token";
const DEFAULT_MODEL_KEY = "default_model";
const STEPS = ["Upload", "Settings", "Process", "View"] as const;

export function ConvertPage() {
  const [modelId, setModelId] = useState<ModelId>("trellis");
  const [hfToken, setHfToken] = useState("");

  useEffect(() => {
    try {
      setHfToken(localStorage.getItem(HF_TOKEN_KEY) ?? "");
      setModelId((localStorage.getItem(DEFAULT_MODEL_KEY) as ModelId) ?? "trellis");
    } catch {
      /* ignore */
    }
  }, []);

  const {
    step,
    imagePreview,
    imageBlob,
    meshBlobUrl,
    meshBlob,
    meshFormat,
    modelUsed,
    statusMessage,
    error,
    setImage,
    convert,
    reset,
    clearError,
  } = useImageTo3D();

  const currentStepIndex =
    step === "processing"
      ? 2
      : step === "success" || step === "error"
        ? 3
        : imagePreview
          ? 1
          : 0;

  const handleConvert = () => {
    if (!imageBlob) return;
    convert(imageBlob, modelId, hfToken || undefined);
  };

  const handleClear = () => {
    setImage(null);
    clearError();
  };

  const [saveStatus, setSaveStatus] = useState<"idle" | "saving" | "saved">("idle");
  const handleSave = async () => {
    if (!meshBlob || !modelUsed) return;
    setSaveStatus("saving");
    try {
      await addSavedResult(meshBlob, modelUsed, meshFormat);
      setSaveStatus("saved");
      setTimeout(() => setSaveStatus("idle"), 2000);
    } catch {
      setSaveStatus("idle");
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 md:px-6">
      <HeroHeader />

      <div className="mt-6 flex justify-end">
        <Link
          to="/settings"
          className="text-sm text-white/60 hover:text-white/90"
        >
          Settings →
        </Link>
      </div>

      <div className="mt-8">
        <div className="flex gap-2">
          {STEPS.map((label, i) => (
            <div
              key={label}
              className={`h-1 flex-1 rounded-full transition-colors ${
                i <= currentStepIndex
                  ? "bg-gradient-to-r from-cyan-500 to-violet-500"
                  : "bg-white/10"
              }`}
            />
          ))}
        </div>
        <p className="mt-2 text-center text-xs text-white/50">
          {STEPS[currentStepIndex]}
        </p>
      </div>

      <main className="mt-8 space-y-6">
        <div className="grid gap-6 lg:grid-cols-2">
          <ImageUpload
            imagePreview={imagePreview}
            onSelect={(blob) => setImage(blob)}
            onClear={handleClear}
            disabled={step === "processing"}
          />
          <SettingsPanel
            modelId={modelId}
            onModelChange={setModelId}
            onTokenChange={setHfToken}
            disabled={step === "processing"}
          />
        </div>

        <div className="flex justify-center">
          <button
            type="button"
            onClick={handleConvert}
            disabled={!imageBlob || step === "processing"}
            className="rounded-xl bg-gradient-to-r from-cyan-500 to-violet-500 px-8 py-3.5 font-semibold text-white shadow-lg transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {step === "processing" ? "Processing…" : "Convert to 3D"}
          </button>
        </div>

        <AnimatePresence>
          <ProcessingStatus message={statusMessage} step={step} />
        </AnimatePresence>

        {error && (
          <motion.div
            className="glass flex items-center justify-between gap-4 rounded-2xl border-red-500/30 p-4"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
          >
            <p className="text-sm text-red-400">{error}</p>
            <button
              type="button"
              onClick={clearError}
              className="rounded-lg bg-red-500/20 px-4 py-2 text-sm text-red-400 hover:bg-red-500/30"
            >
              Dismiss
            </button>
          </motion.div>
        )}

        {(step === "success" || meshBlobUrl) && (
          <motion.section
            className="space-y-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4 }}
          >
            <h2 className="text-lg font-semibold text-white/90">3D Preview</h2>
            <ThreeDViewer meshUrl={meshBlobUrl} format={meshFormat} />
            <DownloadPanel
              meshBlob={meshBlob}
              meshFormat={meshFormat}
              modelUsed={modelUsed}
              onReset={reset}
              onSave={handleSave}
              saveStatus={saveStatus}
            />
          </motion.section>
        )}
      </main>

      <footer className="mt-16 border-t border-white/10 py-8 text-center text-sm text-white/40">
        Powered by Hugging Face Spaces · TRELLIS & TripoSR
      </footer>
    </div>
  );
}
