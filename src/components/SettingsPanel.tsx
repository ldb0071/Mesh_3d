import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import type { ModelId } from "../services/huggingface";

const HF_TOKEN_KEY = "hf_token";

const MODELS: { id: ModelId; name: string; desc: string }[] = [
  { id: "trellis", name: "TRELLIS", desc: "1.2B params, high quality" },
  { id: "triposr", name: "TripoSR", desc: "Fast, single-image" },
];

interface SettingsPanelProps {
  modelId: ModelId;
  onModelChange: (id: ModelId) => void;
  onTokenChange: (token: string) => void;
  disabled?: boolean;
}

export function SettingsPanel({
  modelId,
  onModelChange,
  onTokenChange,
  disabled,
}: SettingsPanelProps) {
  const [token, setToken] = useState(() => {
    try {
      return localStorage.getItem(HF_TOKEN_KEY) ?? "";
    } catch {
      return "";
    }
  });
  const [showToken, setShowToken] = useState(false);

  useEffect(() => {
    onTokenChange(token);
  }, []);

  const handleTokenBlur = () => {
    try {
      localStorage.setItem(HF_TOKEN_KEY, token);
    } catch {
      /* ignore */
    }
    onTokenChange(token);
  };

  return (
    <motion.div
      className="glass rounded-2xl p-6"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.05 }}
    >
      <div className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-white/80">
            Model
          </label>
          <div className="mt-2 flex gap-2">
            {MODELS.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => onModelChange(m.id)}
                disabled={disabled}
                className={`
                  flex-1 rounded-lg px-4 py-3 text-left transition
                  ${
                    modelId === m.id
                      ? "bg-cyan-500/20 text-cyan-400 ring-1 ring-cyan-500/50"
                      : "bg-white/5 text-white/70 hover:bg-white/10"
                  }
                  ${disabled ? "cursor-not-allowed opacity-50" : ""}
                `}
              >
                <span className="font-medium">{m.name}</span>
                <span className="mt-1 block text-xs opacity-70">{m.desc}</span>
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-white/80">
            Hugging Face token
          </label>
          <p className="mt-1 text-xs text-white/50">
            Optional. Helps avoid rate limits on public spaces.
          </p>
          <div className="mt-2 flex gap-2">
            <input
              type={showToken ? "text" : "password"}
              value={token}
              onChange={(e) => setToken(e.target.value)}
              onBlur={handleTokenBlur}
              placeholder="hf_..."
              disabled={disabled}
              className="flex-1 rounded-lg border border-white/10 bg-white/5 px-4 py-2.5 text-white placeholder:text-white/40 focus:border-cyan-500/50 focus:outline-none focus:ring-1 focus:ring-cyan-500/20 disabled:opacity-50"
            />
            <button
              type="button"
              onClick={() => setShowToken(!showToken)}
              className="rounded-lg bg-white/5 px-4 py-2.5 text-white/70 hover:bg-white/10"
              aria-label={showToken ? "Hide token" : "Show token"}
            >
              {showToken ? "Hide" : "Show"}
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
