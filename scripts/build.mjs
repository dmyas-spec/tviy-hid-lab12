import { cp, mkdir, readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { spawnSync } from "node:child_process";

const root = fileURLToPath(new URL("../", import.meta.url));
const tailwind = spawnSync(process.execPath, [
  path.join(root, "node_modules/tailwindcss/lib/cli.js"),
  "-i", "css/input.css", "-o", "css/tailwind.css", "--minify",
], { cwd: root, stdio: "inherit" });
if (tailwind.status !== 0) process.exit(tailwind.status ?? 1);
const destination = path.join(root, "dist");
await mkdir(destination, { recursive: true });
for (const name of ["index.html", "confirmation.html", "robots.txt", "assets", "js"]) {
  await cp(path.join(root, name), path.join(destination, name), { recursive: true });
}
await mkdir(path.join(destination, "css"), { recursive: true });
for (const name of ["tailwind.css", "custom-styles.css"]) {
  await cp(path.join(root, "css", name), path.join(destination, "css", name));
}
let html = await readFile(path.join(destination, "index.html"), "utf8");
for (const name of ["tailwind.css", "custom-styles.css"]) {
  const css = await readFile(path.join(root, "css", name), "utf8");
  html = html.replace(`<link href="css/${name}" rel="stylesheet" />`, `<style>${css}</style>`);
}
await writeFile(path.join(destination, "index.html"), html);
if (!html.includes("<main") || !html.includes("js/landing.js")) {
  throw new Error("The generated landing is incomplete");
}
console.log("Static site prepared in dist; private reports and Git metadata excluded.");
const commit = process.env.VERCEL_GIT_COMMIT_SHA || process.env.GITHUB_SHA || spawnSync("git", ["rev-parse", "HEAD"], {cwd:root,encoding:"utf8"}).stdout?.trim() || "local";
await writeFile(path.join(destination, "release.json"), JSON.stringify({commit, project:"tviy-hid-lab12"}));
