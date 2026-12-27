import { useEffect, useState } from "react";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Bell,
  CheckCheck,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  Lock,
  LogOut,
  Package,
  Search,
  ShieldCheck,
  UserCog,
} from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase/client";
import type { AdminOperator } from "@/lib/admin-access";
import { formatDateTime } from "@/lib/admin-ui";
import {
  adminNavGroups,
  findActiveAdminNav,
  formatOperatorRole,
  getOperatorInitials,
} from "@/components/admin/navigation";
import { AdminMobileNavigation } from "@/components/admin/AdminMobileNavigation";
import { Button } from "@/components/ui/button";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";

type NotificationItem = {
  id: string;
  title: string;
  body: string | null;
  type: string | null;
  link: string | null;
  is_read: boolean;
  created_at: string;
};

type AdminTopbarProps = {
  operator?: AdminOperator;
  mobileNavOpen: boolean;
  onMobileNavOpenChange: (open: boolean) => void;
  onSignOut: () => void;
};

export function AdminTopbar({
  operator,
  mobileNavOpen,
  onMobileNavOpenChange,
  onSignOut,
}: AdminTopbarProps) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { group, item } = findActiveAdminNav(pathname);

  const [cmdOpen, setCmdOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [markingRead, setMarkingRead] = useState(false);

  const displayName = operator?.fullName || operator?.email || "Operator";
  const roleLabel = formatOperatorRole(operator);
  const initials = getOperatorInitials(operator?.fullName, operator?.email);

  // Keyboard shortcut Cmd/Ctrl + K for quick workspace search
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((v) => !v);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const notificationsQuery = useQuery({
    queryKey: ["admin-notifications"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("notifications")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(8);
      if (error) throw error;
      return (data ?? []) as NotificationItem[];
    },
  });

  // Live product catalogue lookup for Command Palette search
  const quickProductsQuery = useQuery({
    queryKey: ["admin-topbar-products"],
    enabled: cmdOpen,
    staleTime: 60_000,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("products")
        .select("id,name,sku,stock_quantity")
        .order("name")
        .limit(40);
      if (error) throw error;
      return data ?? [];
    },
  });

  const notifications = notificationsQuery.data ?? [];
  const unreadCount = notifications.filter((n) => !n.is_read).length;

  async function markAllRead() {
    setMarkingRead(true);
    const { error } = await supabase
      .from("notifications")
      .update({ is_read: true })
      .eq("is_read", false);
    setMarkingRead(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    qc.invalidateQueries({ queryKey: ["admin-notifications"] });
  }

  return (
    <>
      <header className="sticky top-0 z-40 flex h-16 shrink-0 items-center justify-between gap-4 border-b border-border bg-surface/95 px-4 backdrop-blur-sm sm:px-6 lg:px-8">
        {/* Zone 1: Mobile trigger + Editorial Breadcrumb */}
        <div className="flex min-w-0 items-center gap-3">
          <AdminMobileNavigation
            open={mobileNavOpen}
            onOpenChange={onMobileNavOpenChange}
            operator={operator}
            onSignOut={onSignOut}
          />

          <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-sm">
            <Link
              to="/admin"
              className="hidden whitespace-nowrap font-medium text-muted-foreground transition-colors hover:text-primary sm:inline"
            >
              Admin
            </Link>
            <ChevronRight
              className="hidden size-3.5 shrink-0 text-muted-foreground/60 sm:inline"
              aria-hidden
            />
            <span className="hidden whitespace-nowrap text-muted-foreground md:inline">
              {group.heading}
            </span>
            <ChevronRight
              className="hidden size-3.5 shrink-0 text-muted-foreground/60 md:inline"
              aria-hidden
            />
            <span className="truncate font-display text-sm font-bold text-primary sm:text-[15px]">
              {item.label}
            </span>
          </nav>
        </div>

        {/* Zone 2 & 3: Workspace Search, Notifications, Operator Menu */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
          {/* Quick Search Trigger */}
          <button
            type="button"
            onClick={() => setCmdOpen(true)}
            aria-label="Search workspace and products"
            className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-md border border-border bg-surface-sunken px-2.5 text-xs font-medium text-muted-foreground transition-colors hover:border-border-strong hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:w-52 sm:justify-between md:w-64"
          >
            <span className="flex items-center gap-2 truncate">
              <Search className="size-3.5 shrink-0" aria-hidden />
              <span className="hidden truncate sm:inline">Search routes or SKUs…</span>
            </span>
            <kbd className="hidden rounded border border-border bg-surface px-1.5 py-0.5 font-mono text-[10px] font-medium text-muted-foreground sm:inline-block">
              Ctrl K
            </kbd>
          </button>

          {/* Notifications Popover */}
          <Popover open={notifOpen} onOpenChange={setNotifOpen}>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                size="icon"
                aria-label={
                  unreadCount > 0
                    ? `Notifications (${unreadCount} unread)`
                    : "Notifications"
                }
                className="relative size-9 border-border bg-surface hover:bg-secondary"
              >
                <Bell className="size-4 text-foreground" aria-hidden />
                {unreadCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex min-w-[18px] items-center justify-center rounded-sm bg-brand-cta px-1 font-mono text-[10px] font-bold leading-4 text-white tabular-nums">
                    {unreadCount}
                  </span>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-80 p-0 sm:w-96">
              <div className="flex items-center justify-between border-b border-border px-4 py-3">
                <div>
                  <p className="font-display text-sm font-bold text-primary">Notifications</p>
                  <p className="text-xs text-muted-foreground tabular-nums">
                    {unreadCount > 0
                      ? `${unreadCount} unread alert${unreadCount === 1 ? "" : "s"}`
                      : "All notifications read"}
                  </p>
                </div>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    disabled={markingRead}
                    onClick={markAllRead}
                    className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-brand-steel hover:text-brand hover:underline disabled:opacity-50"
                  >
                    <CheckCheck className="size-3.5" aria-hidden />
                    <span>{markingRead ? "Updating…" : "Mark all read"}</span>
                  </button>
                )}
              </div>

              <div className="max-h-72 divide-y divide-border overflow-y-auto">
                {notificationsQuery.isError ? (
                  <div className="px-4 py-6 text-center text-xs text-muted-foreground">
                    Could not load notifications right now.
                  </div>
                ) : notifications.length === 0 ? (
                  <div className="px-4 py-8 text-center">
                    <Bell className="mx-auto mb-2 size-5 text-muted-foreground/50" aria-hidden />
                    <p className="text-sm font-medium text-foreground">No notifications yet</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      System alerts and order notices will appear here.
                    </p>
                  </div>
                ) : (
                  notifications.map((n) => (
                    <div
                      key={n.id}
                      className={cn(
                        "px-4 py-3 text-sm transition-colors",
                        !n.is_read && "bg-info-surface/40",
                      )}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-medium text-foreground">{n.title}</p>
                        {!n.is_read && (
                          <span className="shrink-0 font-mono text-[10px] font-semibold uppercase tracking-wide text-info-foreground">
                            Unread
                          </span>
                        )}
                      </div>
                      {n.body && (
                        <p className="mt-0.5 text-xs text-muted-foreground">{n.body}</p>
                      )}
                      <p className="mt-1 font-mono text-[11px] tabular-nums text-muted-foreground">
                        {formatDateTime(n.created_at)}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </PopoverContent>
          </Popover>

          {/* Operator Profile Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                aria-label="Open account menu"
                className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-md border border-border bg-surface px-2 text-left transition-colors hover:border-border-strong hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span
                  aria-hidden
                  className="flex size-6 shrink-0 items-center justify-center rounded-sm bg-brand-navy-darkest font-display text-[11px] font-bold text-white"
                >
                  {initials}
                </span>
                <span className="hidden min-w-0 sm:block">
                  <span className="block max-w-[140px] truncate text-xs font-semibold leading-tight text-foreground">
                    {displayName}
                  </span>
                </span>
                <ChevronDown className="size-3.5 text-muted-foreground" aria-hidden />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-60">
              <DropdownMenuLabel className="font-normal">
                <p className="truncate font-display text-sm font-bold text-primary">
                  {displayName}
                </p>
                {operator?.email && (
                  <p className="truncate text-xs text-muted-foreground">{operator.email}</p>
                )}
                <p className="mt-1 font-mono text-[11px] font-medium text-brand-steel">
                  Role · {roleLabel}
                </p>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link to="/admin/account">
                  <UserCog aria-hidden />
                  <span>My Account</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link to="/admin/security">
                  <ShieldCheck aria-hidden />
                  <span>Security Settings</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link to="/">
                  <ExternalLink aria-hidden />
                  <span>View Public Website</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={onSignOut}
                className="text-destructive focus:bg-destructive/10 focus:text-destructive"
              >
                <LogOut aria-hidden />
                <span>Sign Out</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      {/* Command Search Palette */}
      <CommandDialog open={cmdOpen} onOpenChange={setCmdOpen}>
        <CommandInput placeholder="Type a destination or product SKU…" />
        <CommandList>
          <CommandEmpty>No matching admin sections or products found.</CommandEmpty>
          {adminNavGroups.map((group) => (
            <CommandGroup key={group.heading} heading={group.heading}>
              {group.items.map((navItem) => {
                const locked = Boolean(navItem.ownerOnly && operator && !operator.isOwner);
                return (
                  <CommandItem
                    key={navItem.to}
                    value={`${navItem.label} ${navItem.description}`}
                    onSelect={() => {
                      setCmdOpen(false);
                      navigate({ to: navItem.to });
                    }}
                  >
                    <navItem.icon className="text-brand-steel" aria-hidden />
                    <div className="min-w-0 flex-1">
                      <span className="font-medium">{navItem.label}</span>
                      <span className="ml-2 text-xs text-muted-foreground">
                        {navItem.description}
                      </span>
                    </div>
                    {locked && <Lock className="size-3.5 text-muted-foreground" aria-hidden />}
                  </CommandItem>
                );
              })}
            </CommandGroup>
          ))}

          {(quickProductsQuery.data?.length ?? 0) > 0 && (
            <>
              <CommandSeparator />
              <CommandGroup heading="Catalogue Products">
                {(quickProductsQuery.data ?? []).map((p) => (
                  <CommandItem
                    key={p.id}
                    value={`${p.name} ${p.sku ?? ""}`}
                    onSelect={() => {
                      setCmdOpen(false);
                      navigate({ to: "/admin/inventory" });
                    }}
                  >
                    <Package className="text-muted-foreground" aria-hidden />
                    <div className="min-w-0 flex-1 truncate">
                      <span className="font-medium">{p.name}</span>
                      {p.sku && (
                        <span className="ml-2 font-mono text-xs text-muted-foreground">
                          {p.sku}
                        </span>
                      )}
                    </div>
                    <span className="font-mono text-xs tabular-nums text-muted-foreground">
                      Stock: {p.stock_quantity}
                    </span>
                  </CommandItem>
                ))}
              </CommandGroup>
            </>
          )}
        </CommandList>
      </CommandDialog>
    </>
  );
}
