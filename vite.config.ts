import { defineConfig } from "vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import tsConfigPaths from "vite-tsconfig-paths";
import { nitro } from "nitro/vite";

const preset =
  process.env.DEPLOY_PRESET ??
  (process.env.VERCEL ? "vercel" : "node-server");

function onwarn(
  warning: { code?: string; message: string },
  warn: (warning: { code?: string; message: string }) => void,
) {
  if (
    warning.code === "MODULE_LEVEL_DIRECTIVE" &&
    warning.message.includes('"use client"')
  ) {
    return;
  }

  warn(warning);
}

export default defineConfig({
  server: {
    host: "0.0.0.0",
    port: 3000,
    allowedHosts: true,
  },

  build: {
    rolldownOptions: { onwarn },
  },

  environments: {
    ssr: {
      build: {
        rolldownOptions: {
          onwarn,
          output: {
            codeSplitting: false,
          },
        },
      },
    },
  },

  resolve: {
    dedupe: [
      "react",
      "react-dom",
      "@tanstack/react-router",
      "@tanstack/react-start",
    ],
  },

  plugins: [
    tsConfigPaths({ projects: ["./tsconfig.json"] }),
    tailwindcss(),
    tanstackStart({ server: { entry: "server" } }),
    nitro({ preset, noExternals: ["tslib"], inlineDynamicImports: true }),
    viteReact(),
  ],
});