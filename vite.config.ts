// Standalone Vite config — no hosting-vendor plugins.
import { defineConfig } from "vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import tsConfigPaths from "vite-tsconfig-paths";
import { nitro } from "nitro/vite";

// Nitro preset: Vercel sets VERCEL=1 automatically. Override with DEPLOY_PRESET
// (e.g. "cloudflare-module", "netlify"). Defaults to a Node.js server in dist/.
const preset = process.env.DEPLOY_PRESET ?? (process.env.VERCEL ? "vercel" : "node-server");
// Vercel needs its own output folder; every other target writes to dist/.
const output = preset === "vercel" ? {} : { output: { dir: "dist" } };

// Third-party React libraries ship "use client" directives that do not apply to
// this Vite/TanStack Start bundle; suppress only that harmless Rolldown warning.
function onwarn(
  warning: { code?: string; message: string },
  warn: (warning: { code?: string; message: string }) => void,
) {
  if (warning.code === "MODULE_LEVEL_DIRECTIVE" && warning.message.includes('"use client"')) {
    return;
  }
  warn(warning);
}

export default defineConfig(({ command }) => ({
  server: { host: "0.0.0.0", port: 3000, allowedHosts: true },
  build: { rolldownOptions: { onwarn } },
  resolve: { dedupe: ["react", "react-dom", "@tanstack/react-router", "@tanstack/react-start"] },
  plugins: [
    tsConfigPaths({ projects: ["./tsconfig.json"] }),
    tailwindcss(),
    tanstackStart({ server: { entry: "server" } }),
    ...(command === "build" ? [nitro({ preset, ...output, rolldownConfig: { onwarn } })] : []),
    viteReact(),
  ],
}));
