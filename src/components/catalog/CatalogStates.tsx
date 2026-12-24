import { Link, useRouter } from "@tanstack/react-router";
import { AlertTriangle, PackageSearch } from "lucide-react";
import { whatsappLink } from "@/lib/site-config";

export function CatalogLoading() {
  return (
    <>
      <div
        role="status"
        aria-live="polite"
        className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8"
      >
        <span className="sr-only">Loading products</span>
        <div className="h-10 w-2/3 max-w-md animate-pulse rounded-sm bg-alloy/40 motion-reduce:animate-none" />
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="overflow-hidden rounded-sm border border-alloy/40 bg-white">
              <div className="aspect-[4/3] animate-pulse bg-alloy/30 motion-reduce:animate-none" />
              <div className="space-y-3 p-5">
                <div className="h-4 w-1/3 animate-pulse rounded-sm bg-alloy/30 motion-reduce:animate-none" />
                <div className="h-5 w-3/4 animate-pulse rounded-sm bg-alloy/40 motion-reduce:animate-none" />
                <div className="h-4 w-full animate-pulse rounded-sm bg-alloy/30 motion-reduce:animate-none" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

export function CatalogError({ message }: { message?: string }) {
  const router = useRouter();
  return (
    <>
      <div className="mx-auto max-w-xl px-4 py-24 text-center sm:px-6">
        <AlertTriangle className="mx-auto size-12 text-steel" aria-hidden />
        <h1 className="mt-5 font-display text-3xl font-extrabold text-ink">
          We couldn&apos;t load the products
        </h1>
        <p className="mt-3 text-base text-ink/70">
          {message || "Something went wrong while loading the catalogue."} Check your connection and
          try again, or contact us and we&apos;ll help you directly.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <button
            type="button"
            onClick={() => router.invalidate()}
            className="inline-flex h-12 items-center justify-center rounded-md bg-brand px-7 text-base font-semibold text-white hover:bg-ink"
          >
            Try again
          </button>
          <a
            href={whatsappLink("Hello IZEMS, I'd like to enquire about your products.")}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-12 items-center justify-center rounded-md border border-ink/30 px-7 text-base font-semibold text-ink hover:bg-white"
          >
            Ask on WhatsApp
          </a>
        </div>
      </div>
    </>
  );
}

/** Adapter used as a route `errorComponent` (receives the router's props). */
export function CatalogRouteError({ error }: { error: unknown }) {
  return <CatalogError message={error instanceof Error ? error.message : undefined} />;
}

export function ProductNotFound() {
  return (
    <>
      <div className="mx-auto max-w-xl px-4 py-24 text-center sm:px-6">
        <PackageSearch className="mx-auto size-12 text-steel" aria-hidden />
        <h1 className="mt-5 font-display text-3xl font-extrabold text-ink">Product not found</h1>
        <p className="mt-3 text-base text-ink/70">
          This product may have been renamed or is no longer available. Browse the catalogue to find
          what you need, or ask us about it.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            to="/products"
            className="inline-flex h-12 items-center justify-center rounded-md bg-brand px-7 text-base font-semibold text-white hover:bg-ink"
          >
            Back to Products
          </Link>
          <Link
            to="/"
            hash="contact"
            className="inline-flex h-12 items-center justify-center rounded-md border border-ink/30 px-7 text-base font-semibold text-ink hover:bg-white"
          >
            Contact us
          </Link>
        </div>
      </div>
    </>
  );
}
