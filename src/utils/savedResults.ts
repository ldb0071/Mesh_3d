import type { ModelId } from "../services/huggingface";

export interface SavedResult {
  id: string;
  createdAt: number;
  modelUsed: ModelId;
  format: "glb" | "obj";
  meshBase64: string;
  thumbnailBase64?: string;
}

const STORAGE_KEY = "imag_to_3d_saved";
const MAX_SAVED = 10;

export function getSavedResults(): SavedResult[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as SavedResult[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function addSavedResult(
  meshBlob: Blob,
  modelUsed: ModelId,
  format: "glb" | "obj",
  thumbnailBlob?: Blob
): Promise<SavedResult> {
  const results = getSavedResults();
  const id = `mesh_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;

  const toBase64 = (blob: Blob): Promise<string> =>
    new Promise((resolve, reject) => {
      const r = new FileReader();
      r.onload = () => resolve((r.result as string).split(",")[1] ?? "");
      r.onerror = reject;
      r.readAsDataURL(blob);
    });

  const meshBase64 = await toBase64(meshBlob);
  const thumbnailBase64 = thumbnailBlob ? await toBase64(thumbnailBlob) : undefined;
  const item: SavedResult = {
    id,
    createdAt: Date.now(),
    modelUsed,
    format,
    meshBase64,
    thumbnailBase64,
  };
  const updated = [item, ...results].slice(0, MAX_SAVED);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  return item;
}

export function deleteSavedResult(id: string): void {
  const results = getSavedResults().filter((r) => r.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(results));
}

export function getMeshBlobUrl(result: SavedResult): string {
  const mime = result.format === "glb" ? "model/gltf-binary" : "model/obj";
  const binary = atob(result.meshBase64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  const blob = new Blob([bytes], { type: mime });
  return URL.createObjectURL(blob);
}
