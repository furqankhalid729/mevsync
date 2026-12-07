#!/usr/bin/env node
/**
 * After `next build`, makes .next/standalone a complete, self-contained app:
 * Next leaves public/ and .next/static out of the standalone folder, so they
 * are copied in here. Upload the folder's contents and run `node server.js`.
 *
 *   npm run build   (runs this script after `next build --webpack`)
 */
import fs from "node:fs/promises";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const out = path.join(root, ".next", "standalone");

try {
  await fs.access(path.join(out, "server.js"));
} catch {
  console.error("No .next/standalone/server.js: run `npm run build` first (needs output: \"standalone\").");
  process.exit(1);
}

await fs.cp(path.join(root, "public"), path.join(out, "public"), { recursive: true, force: true });
await fs.cp(path.join(root, ".next", "static"), path.join(out, ".next", "static"), { recursive: true, force: true });

console.log(`Standalone app ready in ${path.relative(root, out)}: upload its contents and run \`node server.js\`.`);
