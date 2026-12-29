import { Link, useRouter } from "@tanstack/react-router";
import { AlertTriangle, MessageCircle, PackageSearch, RotateCcw } from "lucide-react";
import { whatsappLink } from "@/lib/site-config";
import { useSiteSettings } from "@/components/site/SiteSettingsProvider";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export function CatalogLoading() {
  return (
    <div role="status" aria-live="polite" className="bg-background">
      <span className="sr-only">Loading products</span>
      <div className="border-b border-border bg-ink py-10 sm:py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Skeleton className="h-4 w-32 bg-white/15" />
          <Skeleton className="mt-4 h-10 w-72 max-w-full bg-white/20" />
          <Skeleton className="mt-3 h-5 w-[32rem] max-w-full bg-white/12" />
          <Skeleton className="mt-6 h-12 w-full max-w-2xl bg-white/15" />
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[252px_1fr] lg:gap-10">
          <div className="hidden space-y-2 lg:block">
            <Skeleton className="h-5 w-24" />
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-10 w-full" />
            ))}
          </div>

          <div>
            <div className="flex items-end justify-between border-b border-border pb-4">
              <div className="space-y-2">
                <Skeleton className="h-6 w-36" />
                <Skeleton className="h-4 w-48" />
              </div>
              <Skeleton className="h-10 w-44" />
            </div>

            <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="overflow-hidden rounded-md border border-border bg-surface">
                  <Skeleton className="aspect-[4/3] w-full rounded-none" />
                  <div className="space-y-3 p-5">
                    <Skeleton className="h-3.5 w-24" />
                    <Skeleton className="h-5 w-4/5" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-2/3" />
                    <div className="flex gap-2 pt-3">
                      <Skeleton className="h-10 flex-1" />
                      <Skeleton className="h-10 w-24" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function CatalogError({ message }: { message?: string }) {
  const router = useRouter();
  const settings = useSiteSettings();
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center sm:px-6">
      <div className="mx-auto flex size-12 items-center justify-center rounded-md border border-danger-border bg-danger-surface text-danger-foreground">
        <AlertTriangle className="size-6" aria-hidden />
      </div>
      <h1 className="mt-5 font-display text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
        We couldn&apos;t load the products
      </h1>
      <p className="mt-3 text-base leading-relaxed text-muted-foreground">
        {message || "Something went wrong while loading the catalogue."} Check your connection and
        try again, or contact us directly for pricing and availability.
      </p>
      <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
        <Button
          type="button"
          variant="brand"
          size="lg"
          onClick={() => router.invalidate()}
          className="h-11 px-7"
        >
          <RotateCcw className="size-4" aria-hidden />
          Try again
        </Button>
        <Button asChild variant="outline" size="lg" className="h-11 px-7">
          <a
            href={whatsappLink(
              `Hello ${settings.shortName}, I'd like to enquire about your products.`,
              settings.whatsappNumber,
            )}
            target="_blank"
            rel="noopener noreferrer"
          >
            <MessageCircle className="size-4" aria-hidden />
            Ask on WhatsApp
          </a>
        </Button>
      </div>
    </div>
  );
}

/** Adapter used as a route `errorComponent` (receives the router's props). */
export function CatalogRouteError({ error }: { error: unknown }) {
  return <CatalogError message={error instanceof Error ? error.message : undefined} />;
}

export function ProductNotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center sm:px-6">
      <div className="mx-auto flex size-12 items-center justify-center rounded-md border border-border bg-surface-sunken text-brand-steel">
        <PackageSearch className="size-6" aria-hidden />
      </div>
      <h1 className="mt-5 font-display text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
        Product not found
      </h1>
      <p className="mt-3 text-base leading-relaxed text-muted-foreground">
        This product may have been renamed or is no longer available. Browse the catalogue to find
        what you need, or ask us about it.
      </p>
      <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
        <Button asChild variant="brand" size="lg" className="h-11 px-7">
          <Link to="/products">Back to Products</Link>
        </Button>
        <Button asChild variant="outline" size="lg" className="h-11 px-7">
          <Link to="/" hash="contact">
            Contact us
          </Link>
        </Button>
      </div>
    </div>
  );
}
