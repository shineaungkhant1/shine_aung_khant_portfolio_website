export type ResumeLink = {
  label: string;
  href: string;
  left: string;
  top: string;
  width: string;
  height: string;
};

export type ResumePage = {
  src: string;
  links: ResumeLink[];
};

const MAX_PAGES = 12;
const RENDER_SCALE = 2;

function allowedHref(value: string) {
  try {
    const url = new URL(value, window.location.origin);
    return url.protocol === "http:" || url.protocol === "https:" || url.protocol === "mailto:" || url.protocol === "tel:"
      ? url.href
      : null;
  } catch {
    return null;
  }
}

type PixelHotspot = {
  href: string;
  left: number;
  top: number;
  width: number;
  height: number;
};

function hotspotFromRect(
  rect: number[],
  viewport: { width: number; height: number; convertToViewportPoint: (x: number, y: number) => number[] },
  href: string,
): PixelHotspot | null {
  if (rect.length < 4 || viewport.width <= 0 || viewport.height <= 0) return null;
  const [x1, y1] = viewport.convertToViewportPoint(rect[0], rect[1]);
  const [x2, y2] = viewport.convertToViewportPoint(rect[2], rect[3]);
  const left = Math.min(x1, x2);
  const top = Math.min(y1, y2);
  const width = Math.abs(x2 - x1);
  const height = Math.abs(y2 - y1);
  if (width < 2 || height < 2) return null;
  return { href, left, top, width, height };
}

function overlaps(a: PixelHotspot, b: PixelHotspot) {
  const gap = 6;
  return !(
    a.left + a.width + gap < b.left ||
    b.left + b.width + gap < a.left ||
    a.top + a.height + gap < b.top ||
    b.top + b.height + gap < a.top
  );
}

function mergeHotspots(hotspots: PixelHotspot[], pageWidth: number, pageHeight: number): ResumeLink[] {
  const merged: PixelHotspot[] = [];
  for (const hotspot of hotspots) {
    const match = merged.find((item) => item.href === hotspot.href && overlaps(item, hotspot));
    if (!match) {
      merged.push({ ...hotspot });
      continue;
    }
    const right = Math.max(match.left + match.width, hotspot.left + hotspot.width);
    const bottom = Math.max(match.top + match.height, hotspot.top + hotspot.height);
    match.left = Math.min(match.left, hotspot.left);
    match.top = Math.min(match.top, hotspot.top);
    match.width = right - match.left;
    match.height = bottom - match.top;
  }

  return merged.map((hotspot) => ({
    label: hotspot.href.replace(/^mailto:/i, ""),
    href: hotspot.href,
    left: `${(hotspot.left / pageWidth) * 100}%`,
    top: `${(hotspot.top / pageHeight) * 100}%`,
    width: `${(hotspot.width / pageWidth) * 100}%`,
    height: `${(hotspot.height / pageHeight) * 100}%`,
  }));
}

export async function renderResumePdf(url: string): Promise<ResumePage[]> {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = "/pdfjs/pdf.worker.min.mjs";

  const loadingTask = pdfjs.getDocument({
    url,
    disableFontFace: true,
    useSystemFonts: true,
    useWasm: false,
    standardFontDataUrl: "/pdfjs/standard_fonts/",
  });

  const pdf = await loadingTask.promise;
  const pageCount = Math.min(pdf.numPages, MAX_PAGES);
  const pages: ResumePage[] = [];

  try {
    for (let pageNumber = 1; pageNumber <= pageCount; pageNumber += 1) {
      const page = await pdf.getPage(pageNumber);
      const viewport = page.getViewport({ scale: RENDER_SCALE });
      const canvas = document.createElement("canvas");
      canvas.width = Math.ceil(viewport.width);
      canvas.height = Math.ceil(viewport.height);
      if (!canvas.getContext("2d")) {
        throw new Error("Could not draw the resume preview.");
      }

      await page.render({
        canvas,
        viewport,
        annotationMode: pdfjs.AnnotationMode.DISABLE,
      }).promise;

      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob((value) => {
          if (value) resolve(value);
          else reject(new Error("Could not capture the resume page."));
        }, "image/png");
      });

      const annotations = await page.getAnnotations({ intent: "display" });
      const hotspots: PixelHotspot[] = [];
      for (const annotation of annotations) {
        if (annotation?.subtype !== "Link") continue;
        const href = allowedHref(String(annotation.url || annotation.unsafeUrl || ""));
        if (!href || !Array.isArray(annotation.rect)) continue;
        const hotspot = hotspotFromRect(annotation.rect, viewport, href);
        if (hotspot) hotspots.push(hotspot);
      }

      pages.push({
        src: URL.createObjectURL(blob),
        links: mergeHotspots(hotspots, viewport.width, viewport.height),
      });
      page.cleanup();
    }
  } finally {
    await loadingTask.destroy();
  }

  if (pages.length === 0) {
    throw new Error("This resume has no pages to preview.");
  }
  return pages;
}

export function revokeResumePages(pages: ResumePage[]) {
  for (const page of pages) {
    if (page.src.startsWith("blob:")) URL.revokeObjectURL(page.src);
  }
}
