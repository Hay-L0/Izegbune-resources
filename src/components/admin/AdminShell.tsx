import { useState, type ReactNode } from "react";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard,
  Package,
  Tags,
  Boxes,
  ClipboardList,
  Users,
  MessageSquare,
  Mail,
  Settings,
  ShieldCheck,
  UserCog,
  LogOut,
  Menu,
  ExternalLink,
  FileText,
} from "lucide-react";
import { supabase } from "@/lib/supabase/client";
import logo from "@/assets/izems-logo.png";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

type NavItem = {
  to: string;
  label: string;
  icon: typeof LayoutDashboard;
  exact?: boolean;
};

const nav: NavItem[] = [
  { to: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  { to: "/admin/products", label: "Products", icon: Package },
  { to: "/admin/categories", label: "Categories", icon: Tags },
  { to: "/admin/quotes", label: "Quotes", icon: FileText },
  { to: "/admin/inventory", label: "Inventory", icon: Boxes },
  { to: "/admin/orders", label: "Orders", icon: ClipboardList },
  { to: "/admin/users", label: "Admin Management", icon: Users },
  { to: "/admin/account", label: "My Account", icon: UserCog },
  { to: "/admin/messages", label: "Messages", icon: MessageSquare },
  { to: "/admin/newsletter", label: "Newsletter", icon: Mail },
  { to: "/admin/security", label: "Security", icon: ShieldCheck },
  { to: "/admin/settings", label: "Settings", icon: Settings },
];

export function AdminShell({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  async function signOut() {
    await supabase.auth.signOut();
    navigate({ to: "/auth" });
  }

  const isActive = (to: string, exact?: boolean) =>
    exact ? pathname === to : pathname === to || pathname.startsWith(to + "/");

  const activeLabel = nav.find((item) => isActive(item.to, item.exact))?.label ?? "Dashboard";

  const renderNavLinks = (closeOnSelect: boolean) => (
    <nav aria-label="Admin navigation" className="flex flex-1 flex-col gap-1 overflow-y-auto p-3">
      {nav.map((item) => {
        const active = isActive(item.to, item.exact);
        return (
          <Link
            key={item.to}
            to={item.to}
            aria-current={active ? "page" : undefined}
            onClick={() => {
              if (closeOnSelect) setOpen(false);
            }}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              active
                ? "bg-primary text-primary-foreground"
                : "text-foreground/75 hover:bg-secondary hover:text-primary",
            )}
          >
            <item.icon className="size-4 shrink-0" aria-hidden />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="flex min-h-screen bg-secondary">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-border bg-card lg:flex">
        <div className="flex items-center gap-2.5 border-b border-border px-4 py-4">
          <img src={logo} alt="" width={36} height={36} className="size-9 rounded-md object-contain" />
          <div>
            <p className="font-display text-sm font-extrabold text-primary">IZEMS Admin</p>
            <p className="text-[11px] font-medium text-muted-foreground">
              Operations Console
            </p>
          </div>
        </div>
        {renderNavLinks(false)}
        <div className="border-t border-border p-3">
          <Link
            to="/"
            className="mb-1 flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-foreground/75 transition-colors hover:bg-secondary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <ExternalLink className="size-4" aria-hidden />
            <span>View Website</span>
          </Link>
          <button
            type="button"
            onClick={signOut}
            className="flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-destructive transition-colors hover:bg-destructive/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <LogOut className="size-4" aria-hidden />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-40 flex h-14 items-center justify-between gap-3 border-b border-border bg-card/95 px-4 backdrop-blur lg:hidden">
          <div className="flex items-center gap-3">
            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" aria-label="Open navigation menu">
                  <Menu className="size-5 text-primary" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="flex w-72 flex-col p-0">
                <SheetHeader className="border-b border-border px-4 py-4 text-left">
                  <SheetTitle className="flex items-center gap-2.5 text-sm font-bold text-primary">
                    <img src={logo} alt="" width={28} height={28} className="size-7 rounded-sm object-contain" />
                    <span>IZEMS Admin</span>
                  </SheetTitle>
                </SheetHeader>
                {renderNavLinks(true)}
                <div className="border-t border-border p-3">
                  <Link
                    to="/"
                    onClick={() => setOpen(false)}
                    className="mb-1 flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-foreground/75 transition-colors hover:bg-secondary hover:text-primary"
                  >
                    <ExternalLink className="size-4" aria-hidden />
                    <span>View Website</span>
                  </Link>
                  <button
                    type="button"
                    onClick={signOut}
                    className="flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-destructive hover:bg-destructive/10"
                  >
                    <LogOut className="size-4" aria-hidden />
                    <span>Sign Out</span>
                  </button>
                </div>
              </SheetContent>
            </Sheet>
            <span className="font-display text-sm font-bold text-primary">{activeLabel}</span>
          </div>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-steel hover:text-primary"
          >
            <span>Website</span>
            <ExternalLink className="size-3.5" aria-hidden />
          </Link>
        </header>
        <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}

export function PageHeader({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-3 border-b border-border pb-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="font-display text-2xl font-extrabold tracking-tight text-primary">{title}</h1>
        {description && (
          <p className="mt-1 text-sm text-muted-foreground">{description}</p>
        )}
      </div>
      {action}
    </div>
  );
}

export { Button };