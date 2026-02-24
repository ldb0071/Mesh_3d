import { Client, handle_file } from "@gradio/client";

export type ModelId = "trellis" | "triposr";

const SPACES: Record<ModelId, string> = {
  trellis: "JeffreyXiang/TRELLIS",
  triposr: "stabilityai/TripoSR",
};

const RETRY_DELAY_MS = 15000;
const MAX_RETRIES = 5;

export interface ConversionResult {
  meshUrl: string;
  format: "glb" | "obj";
  modelUsed: ModelId;
}

export interface ConversionOptions {
  imageBlob: Blob;
  modelId: ModelId;
  hfToken?: string;
  seed?: number;
  onStatus?: (message: string) => void;
}

function is503OrUnavailable(err: unknown): boolean {
  const msg = (err instanceof Error ? err.message : String(err)).toLowerCase();
  return (
    msg.includes("503") ||
    msg.includes("service unavailable") ||
    msg.includes("failed to fetch") ||
    msg.includes("unavailable") ||
    msg.includes("network") ||
    msg.includes("timeout") ||
    msg.includes("load")
  );
}

const SPACES_ALLOW_DUPLICATE = new Set(["JeffreyXiang/TRELLIS"]);

async function connectToSpace(
  spaceId: string,
  hfToken: string | undefined,
  onStatus?: (msg: string) => void
): Promise<Awaited<ReturnType<typeof Client.connect>>> {
  const opts = {
    token: hfToken as `hf_${string}` | undefined,
    status_callback: (s: { message?: string; detail?: string }) =>
      onStatus?.(s.message || s.detail || "Loading..."),
  };
  if (hfToken && SPACES_ALLOW_DUPLICATE.has(spaceId)) {
    onStatus?.("Using your Space copy for faster startup...");
    try {
      return await Client.duplicate(spaceId, { ...opts, private: false });
    } catch {
      onStatus?.("Connecting to public Space...");
    }
  } else {
    onStatus?.("Connecting to Space...");
  }
  return Client.connect(spaceId, opts);
}

async function withRetry<T>(
  fn: () => Promise<T>,
  onStatus?: (msg: string) => void
): Promise<T> {
  let lastErr: Error | null = null;
  for (let i = 0; i < MAX_RETRIES; i++) {
    try {
      return await fn();
    } catch (e) {
      lastErr = e instanceof Error ? e : new Error(String(e));
      if (is503OrUnavailable(lastErr) && i < MAX_RETRIES - 1) {
        const wait = RETRY_DELAY_MS * (i + 1);
        onStatus?.(`Space is sleeping or busy (503). Retry ${i + 1}/${MAX_RETRIES - 1} in ${wait / 1000}s...`);
        await new Promise((r) => setTimeout(r, wait));
      } else {
        throw lastErr;
      }
    }
  }
  throw lastErr;
}

function extractMeshUrl(result: unknown): string | null {
  if (typeof result === "string" && (result.endsWith(".glb") || result.endsWith(".obj") || result.endsWith(".ply"))) {
    return result;
  }
  if (Array.isArray(result)) {
    for (const item of result) {
      if (typeof item === "string" && (item.endsWith(".glb") || item.endsWith(".obj") || item.endsWith(".ply"))) {
        return item;
      }
      if (item && typeof item === "object" && "url" in item) {
        return (item as { url: string }).url;
      }
      if (item && typeof item === "object" && "path" in item) {
        return (item as { path: string }).path;
      }
    }
  }
  if (result && typeof result === "object") {
    const obj = result as Record<string, unknown>;
    if (typeof obj.url === "string") return obj.url;
    if (typeof obj.path === "string") return obj.path;
    if (obj.mesh && typeof (obj.mesh as { url?: string }).url === "string") {
      return (obj.mesh as { url: string }).url;
    }
  }
  return null;
}

async function predictWithParams(
  app: Awaited<ReturnType<typeof Client.connect>>,
  endpoint: string | number,
  payload: unknown[] | Record<string, unknown>
): Promise<unknown> {
  return app.predict(endpoint, payload);
}

function buildPayloadFromApi(
  apiInfo: { named_endpoints?: Record<string, { parameters?: { parameter_name?: string; label?: string; parameter_has_default?: boolean; parameter_default?: unknown; component?: string }[] }>; unnamed_endpoints?: Record<number, { parameters?: { parameter_name?: string; label?: string; parameter_has_default?: boolean; parameter_default?: unknown; component?: string }[] }> },
  endpoint: string | number,
  imageFile: ReturnType<typeof handle_file>,
  extra: Record<string, unknown>
): unknown[] | Record<string, unknown> {
  const endpointInfo = typeof endpoint === "number"
    ? apiInfo?.unnamed_endpoints?.[endpoint]
    : apiInfo?.named_endpoints?.["/" + String(endpoint).replace(/^\//, "")] ?? apiInfo?.named_endpoints?.[String(endpoint)];
  const params = endpointInfo?.parameters ?? [];
  const payload: Record<string, unknown> = {};
  const nameToExtra: Record<string, string> = {
    multiimage_prompt: "multiimages",
    multiimages: "multiimages",
    is_multiimage: "is_multiimage",
    seed: "seed",
    ss_guidance_strength: "ss_guidance_strength",
    ss_sampling_steps: "ss_sampling_steps",
    slat_guidance_strength: "slat_guidance_strength",
    slat_sampling_steps: "slat_sampling_steps",
    multiimage_algo: "multiimage_algo",
  };
  for (const p of params) {
    const name = p?.parameter_name ?? p?.label;
    if (!name) continue;
    const n = String(name).toLowerCase();
    const c = p?.component ?? "";
    if (n.includes("image") || n.includes("img") || c.includes("image")) {
      payload[name] = imageFile;
    } else if (nameToExtra[name] && extra[nameToExtra[name]] !== undefined) {
      payload[name] = extra[nameToExtra[name]];
    } else if (p.parameter_has_default && p.parameter_default !== undefined) {
      payload[name] = p.parameter_default;
    }
  }
  if (Object.keys(payload).length > 0) return payload;
  if (Object.keys(extra).length === 0) return [imageFile];
  return { image: imageFile, ...extra };
}

async function convertWithTrellis(
  imageBlob: Blob,
  hfToken: string | undefined,
  onStatus?: (msg: string) => void
): Promise<ConversionResult> {
  return withRetry(async () => {
    const app = await connectToSpace(SPACES.trellis, hfToken, onStatus);
    onStatus?.("Processing image with TRELLIS...");
    const imageFile = handle_file(imageBlob);
    const apiInfo = await app.view_api();
    const extra = {
      multiimages: [],
      is_multiimage: false,
      seed: 0,
      ss_guidance_strength: 7.5,
      ss_sampling_steps: 12,
      slat_guidance_strength: 3.0,
      slat_sampling_steps: 12,
      multiimage_algo: "stochastic",
    };
    const endpointsToTry: (string | number)[] = [0, 1, 2, "/image_to_3d", "/predict"];
    let lastError: Error | null = null;
    for (const ep of endpointsToTry) {
      try {
        const payload = buildPayloadFromApi(apiInfo, ep, imageFile, extra);
        const result = await predictWithParams(app, ep, payload);
      const state = result as { mesh?: { vertices?: unknown; faces?: unknown } | string } | string;
      if (typeof state === "object" && state?.mesh) {
        const mesh = state.mesh;
        if (typeof mesh === "string") {
          return { meshUrl: mesh, format: "glb", modelUsed: "trellis" };
        }
        const glbUrl = extractMeshUrl(result);
        if (glbUrl) return { meshUrl: glbUrl, format: "glb", modelUsed: "trellis" };
      }
      const url = extractMeshUrl(result);
      if (url) return { meshUrl: url, format: url.endsWith(".obj") ? "obj" : "glb", modelUsed: "trellis" };
    } catch (e) {
      lastError = e instanceof Error ? e : new Error(String(e));
    }
  }
  throw lastError || new Error("TRELLIS did not return a mesh.");
  }, onStatus);
}

async function convertWithTripoSR(
  imageBlob: Blob,
  hfToken: string | undefined,
  onStatus?: (msg: string) => void
): Promise<ConversionResult> {
  return withRetry(async () => {
    const app = await connectToSpace(SPACES.triposr, hfToken, onStatus);
    onStatus?.("Processing image with TripoSR...");
    const imageFile = handle_file(imageBlob);
    const apiInfo = await app.view_api();
    const endpointsToTry: (string | number)[] = [0, 1, "/predict", "/generate"];
    let lastError: Error | null = null;
    for (const ep of endpointsToTry) {
      try {
        const payload = buildPayloadFromApi(apiInfo, ep, imageFile, {});
        const result = await predictWithParams(app, ep, payload);
        const url = extractMeshUrl(result);
        if (url) return { meshUrl: url, format: url.endsWith(".obj") ? "obj" : "glb", modelUsed: "triposr" };
      } catch (e) {
        lastError = e instanceof Error ? e : new Error(String(e));
      }
    }
    throw lastError || new Error("TripoSR did not return a mesh.");
  }, onStatus);
}

export async function convertImageTo3D(options: ConversionOptions): Promise<ConversionResult> {
  const { imageBlob, modelId, hfToken, onStatus } = options;
  if (modelId === "trellis") {
    try {
      return await convertWithTrellis(imageBlob, hfToken, onStatus);
    } catch (err) {
      onStatus?.("TRELLIS failed, falling back to TripoSR...");
      return convertWithTripoSR(imageBlob, hfToken, onStatus);
    }
  }

  return convertWithTripoSR(imageBlob, hfToken, onStatus);
}

export async function fetchMeshAsBlob(url: string): Promise<Blob> {
  const res = await fetch(url);
  if (!res.ok) {
    if (res.status === 503) {
      throw new Error(
        "The Space is temporarily unavailable (503). Please try again in a minute. Adding a Hugging Face token may help."
      );
    }
    throw new Error(`Failed to fetch mesh: ${res.status}`);
  }
  return res.blob();
}
