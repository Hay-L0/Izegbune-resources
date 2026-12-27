import { useCallback, useEffect, useState, type ReactNode } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase/client";
import type { AdminOperator } from "@/lib/admin-access";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { AdminTopbar } from "@/components/admin/AdminTopbar";

const SIDEBAR_STORAGE_KEY = "izems_admin_sidebar_collapsed";

export function AdminLayout({
  children,
  operator,
}: {
  children: ReactNode;
  operator?: AdminOperator;
}) {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(SIDEBAR_STORAGE_KEY);
      if (saved === "true") setCollapsed(true);
    } catch {
      /* ignore storage access errors */
    }
  }, []);

  const toggleCollapse = useCallback(() => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(SIDEBAR_STORAGE_KEY, String(next));
      } catch {
        /* ignore storage access errors */
      }
      return next;
    });
  }, []);

  const handleSignOut = useCallback(async () => {
    await supabase.auth.signOut();
    qc.clear();
    navigate({ to: "/auth" });
  }, [navigate, qc]);

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <AdminSidebar
        operator={operator}
        collapsed={collapsed}
        onToggleCollapse={toggleCollapse}
        onSignOut={handleSignOut}
      />

      <div className="flex min-w-0 flex-1 flex-col bg-background">
        <AdminTopbar
          operator={operator}
          mobileNavOpen={mobileNavOpen}
          onMobileNavOpenChange={setMobileNavOpen}
          onSignOut={handleSignOut}
        />

        <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div className="mx-auto w-full max-w-[1520px]">{children}</div>
        </main>
      </div>
    </div>
  );
}
