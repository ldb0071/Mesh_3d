import { useCallback, useRef } from "react";
import { motion } from "framer-motion";

const ACCEPT = "image/jpeg,image/png,image/webp";
const MAX_SIZE_MB = 10;

interface ImageUploadProps {
  imagePreview: string | null;
  onSelect: (blob: Blob) => void;
  onClear: () => void;
  disabled?: boolean;
}

export function ImageUpload({
  imagePreview,
  onSelect,
  onClear,
  disabled,
}: ImageUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(
    (file: File) => {
      if (!file.type.startsWith("image/")) {
        return;
      }
      if (file.size > MAX_SIZE_MB * 1024 * 1024) {
        return;
      }
      onSelect(file);
    },
    [onSelect]
  );

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      if (disabled) return;
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [disabled, handleFile]
  );

  const onDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const onChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) handleFile(file);
      e.target.value = "";
    },
    [handleFile]
  );

  const onClick = useCallback(() => {
    if (disabled) return;
    inputRef.current?.click();
  }, [disabled]);

  return (
    <motion.div
      className="glass rounded-2xl p-6"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <div className="space-y-4">
        <label className="block text-sm font-medium text-white/80">
          Upload image
        </label>

        {imagePreview ? (
          <div className="relative">
            <img
              src={imagePreview}
              alt="Preview"
              className="mx-auto max-h-64 w-full rounded-xl object-contain"
            />
            <div className="mt-3 flex gap-2">
              <button
                type="button"
                onClick={onClick}
                disabled={disabled}
                className="rounded-lg bg-white/10 px-4 py-2 text-sm font-medium text-white transition hover:bg-white/20 disabled:opacity-50"
              >
                Replace
              </button>
              <button
                type="button"
                onClick={onClear}
                disabled={disabled}
                className="rounded-lg bg-red-500/20 px-4 py-2 text-sm font-medium text-red-400 transition hover:bg-red-500/30 disabled:opacity-50"
              >
                Clear
              </button>
            </div>
          </div>
        ) : (
          <div
            onClick={onClick}
            onDrop={onDrop}
            onDragOver={onDragOver}
            className={`
              flex min-h-[200px] cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-white/20
              bg-white/5 transition hover:border-cyan-500/50 hover:bg-white/10
              ${disabled ? "cursor-not-allowed opacity-50" : ""}
            `}
          >
            <svg
              className="mb-3 h-12 w-12 text-white/40"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"
              />
            </svg>
            <p className="text-sm text-white/60">
              Drag & drop or click to upload
            </p>
            <p className="mt-1 text-xs text-white/40">
              JPEG, PNG, WebP up to {MAX_SIZE_MB}MB
            </p>
          </div>
        )}

        <input
          ref={inputRef}
          type="file"
          accept={ACCEPT}
          onChange={onChange}
          className="hidden"
        />
      </div>
    </motion.div>
  );
}
