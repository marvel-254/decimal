import path from "node:path";
import { fileURLToPath } from "node:url";
import { config } from "dotenv";

const dbDir = path.dirname(fileURLToPath(import.meta.url));
const backendDir = path.dirname(dbDir);
const repoRoot = path.dirname(backendDir);

let loaded = false;

/**
 * Load local environment files for backend scripts without overriding values
 * already supplied by the runtime (Vercel/Netlify/CI/etc.).
 */
export function loadBackendEnv(): void {
  if (loaded) return;
  loaded = true;

  const candidates = [
    path.join(repoRoot, ".env.local"),
    path.join(repoRoot, ".env"),
    path.join(backendDir, ".env.local"),
    path.join(backendDir, ".env"),
  ];

  for (const file of candidates) {
    config({ path: file, override: false, quiet: true });
  }
}
