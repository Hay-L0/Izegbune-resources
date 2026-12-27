import { createFileRoute, Outlet, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase/client";
import {
  ADMIN_ACCESS_QUERY_KEY,
  fetchMyAdminAccess,
} from "@/lib/admin-access";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { Button } from "@/components/ui/button";
import { LoadingState } from "@/components/ui/states";

export const Route = createFileRoute("/_authenticated/admin")({
  component: AdminGate,
});

function AdminGate() {
  const navigate = useNavigate();
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ADMIN_ACCESS_QUERY_KEY,
    queryFn: fetchMyAdminAccess,
  });

  async function handleSwitchAccount() {
    await supabase.auth.signOut();
    qc.clear();
    navigate({ to: "/auth" });
  }

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-4">
        <LoadingState
          title="Loading command centre…"
          description="Verifying operator permissions."
        />
      </div>
    );
  }

  const isStaff =
    data != null &&
    data.status === "active" &&
    data.roles.some((r) => r === "admin" || r === "staff");

  if (!isStaff) {
    const disabled = data != null && data.status !== "active";
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-4">
        <div className="max-w-md rounded-xl border border-border bg-card p-8 text-center shadow-xs">
          <h1 className="font-display text-xl font-bold text-primary">
            {disabled ? "Account disabled" : "Access restricted"}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {disabled
              ? "This account is currently disabled or pending approval. Contact the business owner."
              : "Your signed-in account does not have staff or administrator permissions."}
          </p>
          {data?.email && (
            <p className="mt-3 rounded-md bg-secondary px-3 py-1.5 font-mono text-xs text-foreground">
              Signed in as {data.email}
            </p>
          )}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Button
              onClick={handleSwitchAccount}
              className="bg-brand-cta hover:bg-brand-cta-hover"
            >
              Switch account
            </Button>
            <Button variant="outline" asChild>
              <Link to="/">Back to website</Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <AdminLayout operator={data}>
      <Outlet />
    </AdminLayout>
  );
}