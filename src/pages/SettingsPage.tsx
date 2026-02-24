import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import type { ModelId } from "../services/huggingface";

const HF_TOKEN_KEY = "hf_token";
const DEFAULT_MODEL_KEY = "default_model";
const REQUIREMENTS_KEY = "requirements";

const MODELS: { id: ModelId; name: string }[] = [
  { id: "trellis", name: "TRELLIS" },
  { id: "triposr", name: "TripoSR" },
];

export function SettingsPage() {
  const [token, setToken] = useState("");
  const [showToken, setShowToken] = useState(false);
  const [defaultModel, setDefaultModel] = useState<ModelId>("trellis");
  const [requirements, setRequirements] = useState("");

  useEffect(() => {
    try {
      setToken(localStorage.getItem(HF_TOKEN_KEY) ?? "");
      setDefaultModel((localStorage.getItem(DEFAULT_MODEL_KEY) as ModelId) ?? "trellis");
      setRequirements(localStorage.getItem(REQUIREMENTS_KEY) ?? "");
    } catch {
      /* ignore */
    }
  }, []);

  const saveToken = () => {
    try {
      localStorage.setItem(HF_TOKEN_KEY, token);
    } catch {
      /* ignore */
    }
  };

  const saveRequirements = () => {
    try {
      localStorage.setItem(REQUIREMENTS_KEY, requirements);
    } catch {
      /* ignore */
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 md:px-6">
      <motion.h1
        className="mb-8 text-2xl font-bold gradient-text"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        Settings
      </motion.h1>

      <div className="space-y-8">
        <motion.section
          className="glass rounded-2xl p-6"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
        >
          <h2 className="mb-4 text-lg font-semibold text-white/90">
            Hugging Face Token
          </h2>
          <p className="mb-4 text-sm text-white/60">
            Required for best results. Get one at{" "}
            <a
              href="https://huggingface.co/settings/tokens"
              target="_blank"
              rel="noreferrer"
              className="text-cyan-400 hover:underline"
            >
              huggingface.co/settings/tokens
            </a>
          </p>
          <div className="flex gap-2">
            <input
              type={showToken ? "text" : "password"}
              value={token}
              onChange={(e) => setToken(e.target.value)}
              onBlur={saveToken}
              placeholder="hf_..."
              className="flex-1 rounded-lg border border-white/10 bg-white/5 px-4 py-2.5 text-white placeholder:text-white/40 focus:border-cyan-500/50 focus:outline-none focus:ring-1 focus:ring-cyan-500/20"
            />
            <button
              type="button"
              onClick={() => setShowToken(!showToken)}
              className="rounded-lg bg-white/5 px-4 py-2.5 text-white/70 hover:bg-white/10"
            >
              {showToken ? "Hide" : "Show"}
            </button>
          </div>
        </motion.section>

        <motion.section
          className="glass rounded-2xl p-6"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <h2 className="mb-4 text-lg font-semibold text-white/90">
            Default Model
          </h2>
          <div className="flex gap-2">
            {MODELS.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  setDefaultModel(m.id);
                  try {
                    localStorage.setItem(DEFAULT_MODEL_KEY, m.id);
                  } catch {
                    /* ignore */
                  }
                }}
                className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                  defaultModel === m.id
                    ? "bg-cyan-500/20 text-cyan-400 ring-1 ring-cyan-500/50"
                    : "bg-white/5 text-white/70 hover:bg-white/10"
                }`}
              >
                {m.name}
              </button>
            ))}
          </div>
        </motion.section>

        <motion.section
          className="glass rounded-2xl p-6"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
        >
          <h2 className="mb-4 text-lg font-semibold text-white/90">
            Requirements & Notes
          </h2>
          <p className="mb-4 text-sm text-white/60">
            Add any requirements or notes for your workflow (e.g. image specs, model preferences).
          </p>
          <textarea
            value={requirements}
            onChange={(e) => setRequirements(e.target.value)}
            onBlur={saveRequirements}
            placeholder="e.g. Use square images. TRELLIS works best with object-centered photos..."
            rows={4}
            className="w-full rounded-lg border border-white/10 bg-white/5 px-4 py-3 text-white placeholder:text-white/40 focus:border-cyan-500/50 focus:outline-none focus:ring-1 focus:ring-cyan-500/20"
          />
        </motion.section>
      </div>
    </div>
  );
}
