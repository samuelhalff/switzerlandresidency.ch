import fs from "node:fs/promises";
import path from "node:path";
import { createRequire } from "node:module";

// Next already installs sharp for image processing. No additional image dependency;
// resolve it from Next's package so this works with npm's nested installs as well.
const require = createRequire(import.meta.url);
const sharp = createRequire(require.resolve("next/package.json"))("sharp");
const source = path.resolve("public/images");
const destination = path.join(source, "responsive");
await fs.mkdir(destination, { recursive: true });
const inputs = (await fs.readdir(source)).filter((file) => file.endsWith(".webp")).sort();
if (!inputs.length) throw new Error("No source photographs found");
let count = 0;
let bytes = 0;
for (const file of inputs) {
  const name = file.slice(0, -5);
  const input = path.join(source, file);
  const widths = name === "hero" ? [320, 640, 900, 1024, 1200, 1600] : [320, 640, 900];
  if (name === "home-lakeside") widths.push(1024, 1600);
  const { width: sourceWidth } = await sharp(input).metadata();
  for (const width of widths) {
    // Width descriptors must describe the actual file; never advertise an upscaled image.
    if (!sourceWidth || sourceWidth < width) throw new Error(`${file} is too small for ${width}w`);
    const target = path.join(destination, `${name}-${width}.webp`);
    const info = await sharp(input).resize({ width, withoutEnlargement: true }).webp({ quality: 72, effort: 5 }).toFile(target);
    if (info.width !== width) throw new Error(`Invalid responsive width: ${target}`);
    count++;
    bytes += info.size;
  }
}
console.log(`Generated ${count} responsive image variants (${Math.round(bytes / 1024)} KiB)`);
