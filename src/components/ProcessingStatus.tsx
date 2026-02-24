import { motion } from "framer-motion";

interface ProcessingStatusProps {
  message: string;
  step: "idle" | "processing" | "success" | "error";
}

export function ProcessingStatus({ message, step }: ProcessingStatusProps) {
  if (step !== "processing") return null;

  return (
    <motion.div
      className="glass flex items-center gap-4 rounded-2xl p-4"
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
    >
      <motion.div
        className="h-8 w-8 flex-shrink-0 rounded-full border-2 border-cyan-500/50 border-t-cyan-400"
        animate={{ rotate: 360 }}
        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
      />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-white">Processing</p>
        <p className="truncate text-xs text-white/60">{message}</p>
      </div>
    </motion.div>
  );
}
