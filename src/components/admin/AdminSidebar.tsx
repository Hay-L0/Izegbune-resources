import { Link, useRouterState } from "@tanstack/react-router";
import { motion } from "motion/react";
import {
  ExternalLink,
  Lock,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";
import logo from "@/assets/izems-logo.png";
import type { AdminOperator } from "@/lib/admin-access";
import {
  adminNavGroups,
  formatOperatorRole,
  getOperatorInitials,
  isAdminRouteActive,
} from "@/components/admin/navigation";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

type AdminSidebarProps = {
  operator?: AdminOperator;
  collapsed: boolean;
  onToggleCollapse: () => void;
  onSignOut: () => void;
};

export function AdminSidebar({
  operator,
  collapsed,
  onToggleCollapse,
  onSignOut,
}: AdminSidebarProps) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const roleLabel = formatOperatorRole(operator);
  const displayName = operator?.fullName || operator?.email || "Operator";
  const initials = getOperatorInitials(operator?.fullName, operator?.email);

  return (
    <aside
      aria-label="Primary administration sidebar"
      className={cn(
        "sticky top-0 hidden h-screen shrink-0 flex-col border-r border-white/10 bg-[var(--brand-navy-darkest)] text-white transition-[width] duration-200 ease-[var(--ease-industrial)] lg:flex",
        collapsed ? "w-[76px]" : "w-[264px]",
      )}
    >
      {/* Subtle architectural top gradient & hairline structural rule */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-[color-mix(in_oklab,var(--brand-navy)_55%,transparent)] to-transparent"
      />

      {/* Brand header */}
      <div
        className={cn(
          "relative z-10 flex h-16 shrink-0 items-center border-b border-white/10",
          collapsed ? "justify-center px-2" : "justify-between px-4",
        )}
      >
        <Link
          to="/admin"
          className={cn(
            "flex min-w-0 items-center gap-3 rounded-md py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-sky)]",
            collapsed && "justify-center",
          )}
        >
          <div className="flex size-9 shrink-0 items-center justify-center rounded-md border border-white/15 bg-white p-1 shadow-xs">
            <img
              src={logo}
              alt="IZEMS Global Resources"
              width={28}
              height={28}
              className="size-full object-contain"
            />
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <p className="truncate font-display text-[15px] font-extrabold leading-none tracking-tight text-white">
                IZEMS
              </p>
              <p className="mt-1 truncate text-[11px] font-medium tracking-[0.02em] text-white/65">
                Admin Dashboard
              </p>
            </div>
          )}
        </Link>

        {!collapsed && (
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                onClick={onToggleCollapse}
                aria-label="Collapse sidebar"
                className="inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-md text-white/65 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-sky)]"
              >
                <PanelLeftClose className="size-4" aria-hidden />
              </button>
            </TooltipTrigger>
            <TooltipContent side="right">Collapse navigation</TooltipContent>
          </Tooltip>
        )}
      </div>

      {/* Expand trigger row when collapsed */}
      {collapsed && (
        <div className="relative z-10 flex justify-center border-b border-white/10 py-2">
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                onClick={onToggleCollapse}
                aria-label="Expand sidebar"
                className="inline-flex size-9 cursor-pointer items-center justify-center rounded-md text-white/70 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-sky)]"
              >
                <PanelLeftOpen className="size-4" aria-hidden />
              </button>
            </TooltipTrigger>
            <TooltipContent side="right">Expand navigation</TooltipContent>
          </Tooltip>
        </div>
      )}

      {/* Navigation groups */}
      <nav
        aria-label="Admin navigation"
        className={cn(
          "relative z-10 flex flex-1 flex-col gap-5 overflow-y-auto py-4",
          collapsed ? "px-2" : "px-3",
        )}
      >
        {adminNavGroups.map((group, groupIdx) => (
          <div key={group.heading} className={cn(groupIdx > 0 && "border-t border-white/8 pt-4")}>
            {!collapsed ? (
              <p className="mb-2 px-3 font-display text-[11px] font-semibold tracking-[0.04em] text-white/50">
                {group.heading}
              </p>
            ) : (
              <span className="sr-only">{group.heading}</span>
            )}

            <div className="flex flex-col gap-0.5">
              {group.items.map((item) => {
                const active = isAdminRouteActive(pathname, item.to, item.exact);
                const locked = Boolean(item.ownerOnly && operator && !operator.isOwner);

                const linkContent = (
                  <Link
                    to={item.to}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "group relative flex items-center rounded-md text-[13.5px] font-medium tracking-[0.01em] whitespace-nowrap transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-sky)]",
                      collapsed ? "h-10 justify-center px-2" : "h-9 justify-between gap-2 px-3",
                      active
                        ? "bg-white/[0.11] text-white font-semibold"
                        : "text-white/72 hover:bg-white/[0.06] hover:text-white",
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId="admin-sidebar-active-indicator"
                        transition={{ type: "spring", stiffness: 420, damping: 34 }}
                        aria-hidden="true"
                        className="absolute inset-y-1.5 left-0 w-[3px] rounded-r-sm bg-[var(--brand-sky)]"
                      />
                    )}

                    <span className={cn("flex min-w-0 items-center", !collapsed && "gap-2.5")}>
                      <item.icon
                        className={cn(
                          "size-4 shrink-0 transition-colors",
                          active
                            ? "text-[var(--brand-sky)]"
                            : "text-white/60 group-hover:text-white",
                        )}
                        aria-hidden
                      />
                      {!collapsed && <span className="truncate">{item.label}</span>}
                    </span>

                    {!collapsed && locked && (
                      <Lock
                        className={cn(
                          "size-3.5 shrink-0",
                          active ? "text-white/80" : "text-white/40",
                        )}
                        aria-label="Owner only"
                      />
                    )}
                  </Link>
                );

                if (collapsed) {
                  return (
                    <Tooltip key={item.to}>
                      <TooltipTrigger asChild>{linkContent}</TooltipTrigger>
                      <TooltipContent side="right" className="flex items-center gap-2">
                        <span>{item.label}</span>
                        {locked && <Lock className="size-3 opacity-70" aria-hidden />}
                      </TooltipContent>
                    </Tooltip>
                  );
                }

                return <div key={item.to}>{linkContent}</div>;
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Bottom operator block & system actions */}
      <div className={cn("relative z-10 border-t border-white/10", collapsed ? "p-2" : "p-3")}>
        {!collapsed && operator && (
          <Link
            to="/admin/account"
            className="mb-2.5 flex items-center gap-2.5 rounded-md border border-white/10 bg-white/[0.04] px-2.5 py-2 transition-colors hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-sky)]"
          >
            <span
              aria-hidden
              className="flex size-8 shrink-0 items-center justify-center rounded-md border border-[var(--brand-sky)]/30 bg-[var(--brand-cta)] font-display text-xs font-bold text-white"
            >
              {initials}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-xs font-semibold text-white">
                {displayName}
              </span>
              <span className="mt-0.5 block truncate text-[11px] text-white/60">
                {roleLabel}
                {operator.email ? ` · ${operator.email}` : ""}
              </span>
            </span>
          </Link>
        )}

        <div className="flex flex-col gap-0.5">
          {collapsed ? (
            <Tooltip>
              <TooltipTrigger asChild>
                <Link
                  to="/"
                  aria-label="View public website"
                  className="flex h-9 items-center justify-center rounded-md text-white/70 transition-colors hover:bg-white/[0.08] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-sky)]"
                >
                  <ExternalLink className="size-4 shrink-0" aria-hidden />
                </Link>
              </TooltipTrigger>
              <TooltipContent side="right">View Website</TooltipContent>
            </Tooltip>
          ) : (
            <Link
              to="/"
              className="flex h-9 items-center gap-2.5 rounded-md px-3 text-[13px] font-medium whitespace-nowrap text-white/75 transition-colors hover:bg-white/[0.06] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-sky)]"
            >
              <ExternalLink className="size-4 shrink-0 text-white/55" aria-hidden />
              <span>View Website</span>
            </Link>
          )}

          {collapsed ? (
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  onClick={onSignOut}
                  aria-label="Sign Out"
                  className="flex h-9 w-full cursor-pointer items-center justify-center rounded-md text-red-300 transition-colors hover:bg-red-500/15 hover:text-red-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-sky)]"
                >
                  <LogOut className="size-4 shrink-0" aria-hidden />
                </button>
              </TooltipTrigger>
              <TooltipContent side="right">Sign Out</TooltipContent>
            </Tooltip>
          ) : (
            <button
              type="button"
              onClick={onSignOut}
              className="flex h-9 w-full cursor-pointer items-center gap-2.5 rounded-md px-3 text-[13px] font-medium whitespace-nowrap text-red-300 transition-colors hover:bg-red-500/15 hover:text-red-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-sky)]"
            >
              <LogOut className="size-4 shrink-0" aria-hidden />
              <span>Sign Out</span>
            </button>
          )}
        </div>
      </div>
    </aside>
  );
}
