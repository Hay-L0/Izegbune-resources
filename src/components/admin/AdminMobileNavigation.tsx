import { useEffect } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { ExternalLink, Lock, LogOut, Menu } from "lucide-react";
import logo from "@/assets/izems-logo.png";
import type { AdminOperator } from "@/lib/admin-access";
import {
  adminNavGroups,
  formatOperatorRole,
  getOperatorInitials,
  isAdminRouteActive,
} from "@/components/admin/navigation";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

type AdminMobileNavigationProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  operator?: AdminOperator;
  onSignOut: () => void;
};

export function AdminMobileNavigation({
  open,
  onOpenChange,
  operator,
  onSignOut,
}: AdminMobileNavigationProps) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const roleLabel = formatOperatorRole(operator);
  const displayName = operator?.fullName || operator?.email || "Operator";
  const initials = getOperatorInitials(operator?.fullName, operator?.email);

  // Close drawer automatically whenever the route changes.
  useEffect(() => {
    onOpenChange(false);
  }, [pathname, onOpenChange]);

  return (
    <div className="lg:hidden">
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Open navigation menu"
            className="size-10 border border-border bg-surface hover:bg-secondary"
          >
            <Menu className="size-5 text-primary" aria-hidden />
          </Button>
        </SheetTrigger>

        <SheetContent
          side="left"
          className="flex w-[min(86vw,320px)] flex-col border-r border-white/10 bg-[var(--brand-navy-darkest)] p-0 text-white [&>button]:text-white/75 [&>button:hover]:bg-white/10 [&>button:hover]:text-white"
        >
          <SheetHeader className="border-b border-white/10 px-4 py-4 pr-12 text-left">
            <SheetTitle className="flex items-center gap-3 text-white">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-md border border-white/15 bg-white p-1">
                <img
                  src={logo}
                  alt=""
                  width={24}
                  height={24}
                  className="size-full object-contain"
                />
              </span>
              <span className="min-w-0">
                <span className="block font-display text-sm font-extrabold leading-tight tracking-tight">
                  IZEMS Command Centre
                </span>
                <span className="block text-[11px] font-normal text-white/60">
                  Industrial Operations
                </span>
              </span>
            </SheetTitle>
            <SheetDescription className="sr-only">
              Navigate between IZEMS administration sections.
            </SheetDescription>
          </SheetHeader>

          <nav
            aria-label="Mobile admin navigation"
            className="flex flex-1 flex-col gap-5 overflow-y-auto px-3 py-4"
          >
            {adminNavGroups.map((group, idx) => (
              <div key={group.heading} className={cn(idx > 0 && "border-t border-white/10 pt-4")}>
                <p className="mb-2 px-3 font-display text-[11px] font-semibold tracking-[0.04em] text-white/50">
                  {group.heading}
                </p>
                <div className="flex flex-col gap-1">
                  {group.items.map((item) => {
                    const active = isAdminRouteActive(pathname, item.to, item.exact);
                    const locked = Boolean(item.ownerOnly && operator && !operator.isOwner);
                    return (
                      <Link
                        key={item.to}
                        to={item.to}
                        aria-current={active ? "page" : undefined}
                        onClick={() => onOpenChange(false)}
                        className={cn(
                          "relative flex min-h-[44px] items-center justify-between gap-2 rounded-md px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-sky)]",
                          active
                            ? "bg-white/[0.12] font-semibold text-white"
                            : "text-white/75 hover:bg-white/[0.06] hover:text-white",
                        )}
                      >
                        {active && (
                          <span
                            aria-hidden="true"
                            className="absolute inset-y-2 left-0 w-[3px] rounded-r-sm bg-[var(--brand-sky)]"
                          />
                        )}
                        <span className="flex min-w-0 items-center gap-3">
                          <item.icon
                            className={cn(
                              "size-4 shrink-0",
                              active ? "text-[var(--brand-sky)]" : "text-white/60",
                            )}
                            aria-hidden
                          />
                          <span className="truncate">{item.label}</span>
                        </span>
                        {locked && (
                          <Lock className="size-3.5 shrink-0 text-white/45" aria-label="Owner only" />
                        )}
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>

          <div className="border-t border-white/10 p-3">
            {operator && (
              <Link
                to="/admin/account"
                onClick={() => onOpenChange(false)}
                className="mb-2.5 flex min-h-[44px] items-center gap-2.5 rounded-md border border-white/10 bg-white/[0.04] px-3 py-2 transition-colors hover:bg-white/[0.08]"
              >
                <span
                  aria-hidden
                  className="flex size-8 shrink-0 items-center justify-center rounded-md bg-[var(--brand-cta)] font-display text-xs font-bold text-white"
                >
                  {initials}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-xs font-semibold text-white">
                    {displayName}
                  </span>
                  <span className="block truncate text-[11px] text-white/60">
                    {roleLabel}
                    {operator.email ? ` · ${operator.email}` : ""}
                  </span>
                </span>
              </Link>
            )}

            <Link
              to="/"
              onClick={() => onOpenChange(false)}
              className="flex min-h-[44px] items-center gap-3 rounded-md px-3 text-sm font-medium text-white/75 transition-colors hover:bg-white/[0.06] hover:text-white"
            >
              <ExternalLink className="size-4 shrink-0 text-white/55" aria-hidden />
              <span>View Website</span>
            </Link>
            <button
              type="button"
              onClick={() => {
                onOpenChange(false);
                onSignOut();
              }}
              className="flex min-h-[44px] w-full cursor-pointer items-center gap-3 rounded-md px-3 text-sm font-medium text-red-300 transition-colors hover:bg-red-500/15 hover:text-red-200"
            >
              <LogOut className="size-4 shrink-0" aria-hidden />
              <span>Sign Out</span>
            </button>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
