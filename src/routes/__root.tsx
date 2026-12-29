import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import { MotionConfig } from "motion/react";

import {
  PUBLIC_SITE_SETTING_KEYS,
  resolvePublicSiteConfig,
  toTelHref,
} from "@/lib/site-config";
import { publishAreaServed } from "@/lib/company-claims";
import appCss from "../styles.css?url";
import { isSupabaseConfigured, supabase } from "@/lib/supabase/client";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { RouteProgressBar } from "@/components/site/RouteProgressBar";
import { SiteSettingsProvider } from "@/components/site/SiteSettingsProvider";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  loader: async () => {
    try {
      const { getSiteSettings } = await import("@/lib/catalog.functions");
      const raw = await getSiteSettings();
      const filtered: Record<string, string> = {};
      if (raw && typeof raw === "object") {
        for (const key of PUBLIC_SITE_SETTING_KEYS) {
          if (typeof raw[key] === "string") filtered[key] = raw[key];
        }
      }
      return { siteSettings: filtered };
    } catch {
      return { siteSettings: {} as Record<string, string> };
    }
  },
  staleTime: 15_000,
  head: ({ loaderData }) => {
    const resolved = resolvePublicSiteConfig(loaderData?.siteSettings);
    const jsonLdTelephones = resolved.phones.map((p) =>
      toTelHref(p.display).replace(/^tel:/, ""),
    );
    const localityParts = resolved.address
      .split(",")
      .map((part) => part.trim())
      .filter((part) => part && !/^nigeria$/i.test(part));
    const addressLocality = localityParts.at(-1) || "Lagos";

    return {
      meta: [
        { charSet: "utf-8" },
        { name: "viewport", content: "width=device-width, initial-scale=1" },
        {
          title: `${resolved.name} | ${resolved.tagline}`,
        },
        {
          name: "description",
          content: resolved.description,
        },
        {
          name: "keywords",
          content:
            "steel supplier Nigeria, steel pipes, construction materials Lagos, structural steel Nigeria, H-beams, rebar, galvanized pipes",
        },
        { name: "author", content: resolved.name },
        { name: "theme-color", content: "#0b3d91" },
        { property: "og:site_name", content: resolved.name },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
      links: [
        {
          rel: "stylesheet",
          href: appCss,
        },
        { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
        { rel: "apple-touch-icon", href: "/favicon.svg" },
        { rel: "preconnect", href: "https://fonts.googleapis.com" },
        {
          rel: "preconnect",
          href: "https://fonts.gstatic.com",
          crossOrigin: "anonymous",
        },
        {
          rel: "stylesheet",
          href: "https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=Manrope:wght@500;600;700;800&family=Public+Sans:wght@400;500;600;700&display=swap",
        },
      ],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Organization",
            name: resolved.name,
            description: resolved.description,
            email: resolved.email,
            telephone: jsonLdTelephones,
            address: {
              "@type": "PostalAddress",
              streetAddress: resolved.address,
              addressLocality,
              addressCountry: "NG",
            },
            // Only published once delivery coverage is confirmed (company-claims.ts).
            ...(publishAreaServed() ? { areaServed: "NG" } : {}),
            knowsAbout: [
              "Steel pipes",
              "Structural steel",
              "Building materials",
              "Steel supply",
            ],
          }),
        },
      ],
    };
  },
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const loaderData = Route.useLoaderData();
  const resolvedSiteConfig = resolvePublicSiteConfig(loaderData?.siteSettings);
  const router = useRouter();

  // Keep the router/cache in sync with real identity transitions only.
  useEffect(() => {
    if (!isSupabaseConfigured()) return;
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (
        event !== "SIGNED_IN" &&
        event !== "SIGNED_OUT" &&
        event !== "USER_UPDATED"
      )
        return;
      router.invalidate();
      if (event !== "SIGNED_OUT") queryClient.invalidateQueries();
    });
    return () => data.subscription.unsubscribe();
  }, [router, queryClient]);

  return (
    <QueryClientProvider client={queryClient}>
      <SiteSettingsProvider value={resolvedSiteConfig}>
        <MotionConfig reducedMotion="user">
          <TooltipProvider delayDuration={200}>
            <RouteProgressBar />
            {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
            <Outlet />
            <Toaster richColors position="top-center" />
          </TooltipProvider>
        </MotionConfig>
      </SiteSettingsProvider>
    </QueryClientProvider>
  );
}
