import { createFileRoute } from "@tanstack/react-router";
import { servePublicMedia } from "@/lib/public-media.server";

/** Query-parameter fallback (`/api/public/media?path=...`) for environments where extension URLs hit static dev guards. */
export const Route = createFileRoute("/api/public/media/")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const url = new URL(request.url);
        return servePublicMedia(url.searchParams.get("path"));
      },
    },
  },
});
