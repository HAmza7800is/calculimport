/**
 * Genera importa-coche.zip en el Escritorio (sin node_modules, .next, .git).
 * Uso: npm run export:zip
 */
const { execSync } = require("child_process");
const fs = require("fs");
const path = require("path");
const os = require("os");

const root = path.resolve(__dirname, "..");
const desktop = path.join(os.homedir(), "Desktop", "importa-coche.zip");
const temp = path.join(os.tmpdir(), "importa-coche-export");

const EXCLUDE = new Set(["node_modules", ".next", ".git", "prisma/dev.db", "prisma/dev.db-journal"]);

function copyDir(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const name of fs.readdirSync(src, { withFileTypes: true })) {
    if (EXCLUDE.has(name.name)) continue;
    const s = path.join(src, name.name);
    const d = path.join(dest, name.name);
    if (name.isDirectory()) copyDir(s, d);
    else fs.copyFileSync(s, d);
  }
}

if (fs.existsSync(temp)) fs.rmSync(temp, { recursive: true, force: true });
copyDir(root, temp);
if (fs.existsSync(desktop)) fs.unlinkSync(desktop);

// PowerShell Compress-Archive (Windows)
execSync(`powershell -NoProfile -Command "Compress-Archive -Path '${temp}\\*' -DestinationPath '${desktop}' -Force"`, {
  stdio: "inherit",
});
fs.rmSync(temp, { recursive: true, force: true });
console.log("✔ ZIP creado:", desktop);
