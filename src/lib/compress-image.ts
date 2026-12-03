/** Browser-only image shrink for admin uploads. Keeps aspect ratio and steps quality gently. */

export type CompressImageResult = {
  file: File;
  compressed: boolean;
  originalBytes: number;
  finalBytes: number;
};

const DEFAULT_MAX_BYTES = 1_500_000;
const DEFAULT_MAX_EDGE = 1920;

function extensionFor(mime: string) {
  if (mime === "image/webp") return "webp";
  if (mime === "image/png") return "png";
  return "jpg";
}

function outputMime(inputType: string) {
  if (inputType === "image/webp") return "image/webp";
  if (inputType === "image/png") return "image/png";
  return "image/jpeg";
}

function canvasToBlob(canvas: HTMLCanvasElement, mime: string, quality: number) {
  return new Promise<Blob | null>((resolve) => {
    canvas.toBlob((blob) => resolve(blob), mime, quality);
  });
}

function drawScaled(source: ImageBitmap | HTMLImageElement, maxEdge: number) {
  const width = "width" in source ? source.width : 0;
  const height = "height" in source ? source.height : 0;
  const longest = Math.max(width, height);
  const scale = longest > maxEdge ? maxEdge / longest : 1;
  const targetW = Math.max(1, Math.round(width * scale));
  const targetH = Math.max(1, Math.round(height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = targetW;
  canvas.height = targetH;
  const context = canvas.getContext("2d");
  if (!context) {
    throw new Error("Could not prepare the image for upload");
  }
  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = "high";
  context.drawImage(source as CanvasImageSource, 0, 0, targetW, targetH);
  return canvas;
}

async function loadBitmap(file: File) {
  if (typeof createImageBitmap === "function") {
    return createImageBitmap(file);
  }
  const url = URL.createObjectURL(file);
  try {
    const image = await new Promise<HTMLImageElement>((resolve, reject) => {
      const node = new Image();
      node.onload = () => resolve(node);
      node.onerror = () => reject(new Error("Could not read that image"));
      node.src = url;
    });
    return image;
  } finally {
    URL.revokeObjectURL(url);
  }
}

/**
 * If the file is already under maxBytes, returns it unchanged.
 * Otherwise downscales (max edge) and gently lowers quality until it fits,
 * without upscaling or forcing a tiny pixel size.
 */
export async function compressImageFile(
  file: File,
  options?: { maxBytes?: number; maxEdge?: number },
): Promise<CompressImageResult> {
  const maxBytes = options?.maxBytes ?? DEFAULT_MAX_BYTES;
  const maxEdge = options?.maxEdge ?? DEFAULT_MAX_EDGE;
  const originalBytes = file.size;

  if (!file.type.startsWith("image/") || file.size <= maxBytes) {
    return { file, compressed: false, originalBytes, finalBytes: file.size };
  }

  const bitmap = await loadBitmap(file);
  try {
    let mime = outputMime(file.type);
    // Large PNGs rarely shrink enough as PNG; switch to high-quality JPEG for photos.
    if (mime === "image/png" && file.size > maxBytes) {
      mime = "image/jpeg";
    }

    const edges = [maxEdge, 1600, 1280, 1024];
    const qualities = mime === "image/png" ? [1, 0.92] : [0.92, 0.85, 0.78, 0.7, 0.62];

    let best: Blob | null = null;
    for (const edge of edges) {
      const canvas = drawScaled(bitmap, edge);
      for (const quality of qualities) {
        const blob = await canvasToBlob(canvas, mime, quality);
        if (!blob) continue;
        if (!best || blob.size < best.size) best = blob;
        if (blob.size <= maxBytes) {
          const name = file.name.replace(/\.[^.]+$/, "") || "photo";
          const next = new File([blob], `${name}.${extensionFor(mime)}`, {
            type: mime,
            lastModified: Date.now(),
          });
          return { file: next, compressed: true, originalBytes, finalBytes: next.size };
        }
      }
    }

    if (!best) {
      throw new Error("Could not compress that image");
    }
    const name = file.name.replace(/\.[^.]+$/, "") || "photo";
    const next = new File([best], `${name}.${extensionFor(best.type || mime)}`, {
      type: best.type || mime,
      lastModified: Date.now(),
    });
    return { file: next, compressed: true, originalBytes, finalBytes: next.size };
  } finally {
    if ("close" in bitmap && typeof bitmap.close === "function") {
      bitmap.close();
    }
  }
}

export function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
