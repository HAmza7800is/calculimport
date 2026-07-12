const sharp = require("sharp");

const wheels = [
  { name: "wheel-rear.png", cx: 345, cy: 692, size: 290 },
  { name: "wheel-front.png", cx: 1245, cy: 688, size: 305 },
];

async function extract() {
  for (const w of wheels) {
    const left = Math.round(w.cx - w.size / 2);
    const top = Math.round(w.cy - w.size / 2);
    const r = w.size / 2;
    const mask = Buffer.from(
      `<svg width="${w.size}" height="${w.size}"><circle cx="${r}" cy="${r}" r="${r}" fill="white"/></svg>`
    );
    await sharp("public/golf-8r-black-side.png")
      .extract({ left, top, width: w.size, height: w.size })
      .composite([{ input: mask, blend: "dest-in" }])
      .png()
      .toFile(`public/${w.name}`);
    console.log("wrote", w.name);
  }
}

extract().catch((err) => {
  console.error(err);
  process.exit(1);
});
