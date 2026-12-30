import { createFileRoute } from "@tanstack/react-router";
import { servePublicMedia } from "@/lib/public-media.server";

export const Route = createFileRoute("/api/public/media/$")({
  server: {
    handlers: {
      GET: async ({ params }) => servePublicMedia(params._splat),
    },
  },
});
