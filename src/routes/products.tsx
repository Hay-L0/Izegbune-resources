import { createFileRoute, Outlet } from "@tanstack/react-router";
import { CatalogShell } from "@/components/catalog/CatalogShell";

/**
 * Layout for /products and /products/$slug. The header and footer live here,
 * so they stay in place while the catalogue loads, errors or shows "not found".
 */
export const Route = createFileRoute("/products")({
  component: ProductsLayout,
});

function ProductsLayout() {
  return (
    <CatalogShell>
      <Outlet />
    </CatalogShell>
  );
}
