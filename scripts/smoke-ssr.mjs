// Production-build smoke test: does the server-rendered site start and answer?
//
//   DEPLOY_PRESET=node-server npm run build && npm run smoke:ssr
//
// Added because a bundler chunk-ordering problem once made EVERY page return
// HTTP 500 on one Vite version while `tsc` and `vite build` both passed.
// No database is needed: the database is pointed at a dead port on purpose, and
// pages that need data must show their error state instead of crashing.
import { spawn } from "node:child_process";
import fs from "node:fs";

const entry = fs.existsSync(".output/server/index.mjs")
  ? ".output/server/index.mjs"
  : "dist/server/index.mjs";

const PORT = process.env.SMOKE_PORT ?? "3199";
const server = spawn("node", [entry], {
  env: {
    ...process.env,
    NODE_ENV: "production",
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
  ["/about", [200]],
  ["/services", [200]],
  ["/contact", [200]],
  ["/quote", [200]],
  ["/privacy", [200]],
  ["/terms", [200]],
  ["/cookies", [200]],
  ["/auth", [200]],
  ["/reset-password", [200]],
  ["/admin", [200]],
  ["/admin/products", [200]],
  ["/admin/categories", [200]],
  ["/admin/inventory", [200]],
  ["/admin/orders", [200]],
  ["/admin/quotes", [200]],
  ["/admin/users", [200]],
  ["/admin/settings", [200]],
  ["/admin/security", [200]],
  ["/sitemap.xml", [200]],
  ["/products", [200, 500]],
  ["/products/example", [200, 404, 500]],
];

let failed = 0;
try {
  for (let i = 0; i < 40; i++) {
    try {
      await fetch(`http://127.0.0.1:${PORT}/favicon.svg`);
      break;
    } catch {
      await sleep(250);
    }
  }
  for (const [path, ok] of checks) {
    const res = await fetch(`http://127.0.0.1:${PORT}${path}`);
    const body = await res.text();
    const isErrorPage = body.includes("font: 15px/1.5 system-ui");
    const good =
      ok.includes(res.status) &&
      !isErrorPage &&
      (path === "/sitemap.xml" || body.includes("<html"));
    console.log(`${good ? "PASS" : "FAIL"} ${path} -> ${res.status}`);
    if (!good) failed++;
  }
} finally {
  server.kill();
}
process.exit(failed ? 1 : 0);
