import { copyFileSync, cpSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const destDir = join(root, "public", "pdfjs");

mkdirSync(destDir, { recursive: true });
copyFileSync(
  join(root, "node_modules/pdfjs-dist/build/pdf.worker.min.mjs"),
  join(destDir, "pdf.worker.min.mjs"),
);
cpSync(join(root, "node_modules/pdfjs-dist/standard_fonts"), join(destDir, "standard_fonts"), {
  recursive: true,
});
