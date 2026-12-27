// Production-build smoke test: does the server-rendered site start and answer?
//
//   DEPLOY_PRESET=node-server npm run build && npm run smoke:ssr
//
// Added because a bundler chunk-ordering problem once made EVERY page return
// HTTP 500 on one Vite version while `tsc` and `vite build` both passed.
// No database is needed: the database is pointed at a dead port on purpose, and
// pages that need data must show their error state instead of crashing.
import { spawn } from "node:child_process";

const PORT = process.env.SMOKE_PORT ?? "3199";
const server = spawn("node", ["dist/server/index.mjs"], {
  env: {
    ...process.env,
    PORT,
    SUPABASE_URL: "http://127.0.0.1:59999",
    SUPABASE_PUBLISHABLE_KEY: "smoke",
    SUPABASE_SERVICE_ROLE_KEY: "smoke",
  },
  stdio: "ignore",
});

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
// [path, accepted statuses]. /products and a product page need the database, so
// with it down they must answer with their error page (500), never with a crash
// that leaves no HTML at all.
const checks = [
  ["/", [200]],
  ["/contact", [200]],
  ["/privacy", [200]],
  ["/terms", [200]],
  ["/cookies", [200]],
  ["/auth", [200]],
  ["/sitemap.xml", [200]],
  ["/products", [200, 500]],
  ["/products/example", [200, 404, 500]],
];

let failed = 0;
try {
  for (let i = 0; i < 40; i++) {
    try {
      await fetch(`http://127.0.0.1:${PORT}/privacy`);
      break;
    } catch {
      await sleep(250);
    }
  }
  for (const [path, ok] of checks) {
    const res = await fetch(`http://127.0.0.1:${PORT}${path}`);
    const body = await res.text();
    const good = ok.includes(res.status) && (path === "/sitemap.xml" || body.includes("<html"));
    console.log(`${good ? "PASS" : "FAIL"} ${path} -> ${res.status}`);
    if (!good) failed++;
  }
} finally {
  server.kill();
}
process.exit(failed ? 1 : 0);
