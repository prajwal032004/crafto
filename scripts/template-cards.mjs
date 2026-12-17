// Cuts the long template captures down to the sizes the Templates page shows them at: npm run cards
import fs from "node:fs";
import sharp from "sharp";

const from = "public/templates-preview";
const sizes = { card: [560, 1250, 74], lead: [960, 1500, 76], wall: [640, 420, 72] };
const jobs = fs.readdirSync(from).filter((f) => f.endsWith(".webp")).map((f) => [f, `${from}/${f}`]);
for (const f of ["karvane.webp", "long-sunday.webp"]) jobs.push([f, `${from}/3d/${f}`]);

for (const [size, [w, h, quality]] of Object.entries(sizes)) {
  fs.mkdirSync(`${from}/${size}`, { recursive: true });
  for (const [name, file] of jobs) {
    if (size !== "wall" && file.includes("/3d/")) continue;
    if (size === "wall") { await sharp(file).resize(w, h, { fit: "cover", position: "top" }).webp({ quality }).toFile(`${from}/${size}/${name}`); continue; }
    const { data, info } = await sharp(file).resize({ width: w }).toBuffer({ resolveWithObject: true });
    await sharp(data).extract({ left: 0, top: 0, width: w, height: Math.min(h, info.height) }).webp({ quality }).toFile(`${from}/${size}/${name}`);
  }
}
