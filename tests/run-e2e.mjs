import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const PORT = 3099;
const BASE_URL = `http://127.0.0.1:${PORT}`;
const localCmsDir = path.join(process.cwd(), ".local-cms-e2e");

// Clean any stale local-cms test db before E2E run
if (fs.existsSync(localCmsDir)) {
  fs.rmSync(localCmsDir, { recursive: true, force: true });
}

const nextBin = path.join(process.cwd(), "node_modules", "next", "dist", "bin", "next");
const server = spawn(process.execPath, [nextBin, "start", "-p", String(PORT), "-H", "127.0.0.1"], {
  env: { ...process.env, CMS_MODE: "local", CMS_LOCAL_DIR: ".local-cms-e2e" },
  stdio: ["ignore", "pipe", "pipe"],
});

server.stdout.on("data", (d) => process.stdout.write(`[next] ${d}`));
server.stderr.on("data", (d) => process.stderr.write(`[next:err] ${d}`));

async function waitForHealth() {
  for (let i = 0; i < 40; i++) {
    try {
      const res = await fetch(`${BASE_URL}/api/health`);
      if (res.ok) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error("Server failed to become healthy within 20s");
}

try {
  await waitForHealth();
  const e2e = spawn(process.execPath, [path.join(process.cwd(), "tests", "e2e-api.mjs")], {
    env: { ...process.env, E2E_BASE_URL: BASE_URL },
    stdio: "inherit",
  });
  const code = await new Promise((resolve) => e2e.on("close", resolve));
  if (code !== 0) {
    process.exitCode = code;
  }
} finally {
  server.kill("SIGTERM");
  if (fs.existsSync(localCmsDir)) {
    fs.rmSync(localCmsDir, { recursive: true, force: true });
  }
}
