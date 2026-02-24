import { useState, useCallback } from "react";
import {
  convertImageTo3D,
  fetchMeshAsBlob,
  type ModelId,
  type ConversionResult,
} from "../services/huggingface";

export type Step = "idle" | "processing" | "success" | "error";

export interface UseImageTo3DState {
  step: Step;
  imagePreview: string | null;
  imageBlob: Blob | null;
  meshBlobUrl: string | null;
  meshBlob: Blob | null;
  meshFormat: "glb" | "obj";
  modelUsed: ModelId | null;
  statusMessage: string;
  error: string | null;
}

const initialState: UseImageTo3DState = {
  step: "idle",
  imagePreview: null,
  imageBlob: null,
  meshBlobUrl: null,
  meshBlob: null,
  meshFormat: "glb",
  modelUsed: null,
  statusMessage: "",
  error: null,
};

export function useImageTo3D() {
  const [state, setState] = useState<UseImageTo3DState>(initialState);

  const setImage = useCallback((blob: Blob | null) => {
    if (!blob) {
      setState((s) => ({
        ...s,
        imagePreview: null,
        imageBlob: null,
        step: "idle",
        error: null,
      }));
      return;
    }
    const url = URL.createObjectURL(blob);
    setState((s) => {
      if (s.imagePreview) URL.revokeObjectURL(s.imagePreview);
      return {
        ...s,
        imagePreview: url,
        imageBlob: blob,
        step: "idle",
        error: null,
        meshBlobUrl: s.meshBlobUrl,
        meshBlob: s.meshBlob,
      };
    });
  }, []);

  const convert = useCallback(
    async (imageBlob: Blob, modelId: ModelId, hfToken?: string) => {
      setState((s) => ({
        ...s,
        step: "processing",
        statusMessage: "Starting...",
        error: null,
        meshBlobUrl: s.meshBlobUrl ? s.meshBlobUrl : null,
        meshBlob: null,
      }));

      try {
        const result: ConversionResult = await convertImageTo3D({
          imageBlob,
          modelId,
          hfToken: hfToken || undefined,
          onStatus: (msg) =>
            setState((prev) => ({ ...prev, statusMessage: msg })),
        });

        setState((s) => {
          if (s.meshBlobUrl) URL.revokeObjectURL(s.meshBlobUrl);
          return {
            ...s,
            step: "processing",
            statusMessage: "Downloading mesh...",
          };
        });

        const meshBlob = await fetchMeshAsBlob(result.meshUrl);
        const meshBlobUrl = URL.createObjectURL(meshBlob);

        setState((s) => ({
          ...s,
          step: "success",
          meshBlobUrl,
          meshBlob,
          meshFormat: result.format,
          modelUsed: result.modelUsed,
          statusMessage: "Done!",
          error: null,
        }));
      } catch (err) {
        let message = err instanceof Error ? err.message : "Conversion failed";
        if (message.includes("503") || message.includes("Service Unavailable") || message.includes("Failed to fetch") || message.includes("unavailable") || message.includes("config")) {
          message =
            "The AI Space is sleeping (503). Hugging Face Spaces can take 1–2 minutes to wake. Try again shortly, or add your Hugging Face token and use TRELLIS for a dedicated copy.";
        }
        setState((s) => ({
          ...s,
          step: "error",
          error: message,
          statusMessage: "",
        }));
      }
    },
    []
  );

  const reset = useCallback(() => {
    setState((s) => {
      if (s.imagePreview) URL.revokeObjectURL(s.imagePreview);
      if (s.meshBlobUrl) URL.revokeObjectURL(s.meshBlobUrl);
      return { ...initialState };
    });
  }, []);

  const clearError = useCallback(() => {
    setState((s) => ({ ...s, step: "idle", error: null }));
  }, []);

  return {
    ...state,
    setImage,
    convert,
    reset,
    clearError,
  };
}
