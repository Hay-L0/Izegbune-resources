import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import {
  AlertCircle,
  Ban,
  CheckCircle2,
  KeyRound,
  Lock,
  MoreHorizontal,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { formatDate, formatDateTime, humanize } from "@/lib/admin-ui";
import { PageHeader } from "@/components/admin/AdminShell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState, ErrorState, LoadingState, StatusLabel } from "@/components/ui/states";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { PasswordField } from "@/components/site/PasswordField";
import { PasswordStrength } from "@/components/site/PasswordStrength";
import { validateNewPassword } from "@/lib/password";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  listAccounts,
  createStaffAccount,
  setAccountRole,
  setAccountStatus,
  deleteAccount,
  resetStaffPassword,
  getMyAccess,
  type AccountStatus,
  type ManagedAccount,
  type ManagedRole,
} from "@/lib/admin-users.functions";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/admin/users")({
  component: UsersAdmin,
});

type RoleFilter = "all" | "owner" | ManagedRole;
type StatusFilter = "all" | AccountStatus;

function errText(e: unknown) {
  return e instanceof Error ? e.message : "Something went wrong.";
}

function statusTone(status: AccountStatus): "success" | "warning" | "danger" {
  if (status === "active") return "success";
  if (status === "pending") return "warning";
  return "danger";
}

function UsersAdmin() {
  const qc = useQueryClient();
  const fetchAccess = useServerFn(getMyAccess);
  const fetchAccounts = useServerFn(listAccounts);
  const createFn = useServerFn(createStaffAccount);
  const roleFn = useServerFn(setAccountRole);
  const statusFn = useServerFn(setAccountStatus);
  const deleteFn = useServerFn(deleteAccount);
  const resetFn = useServerFn(resetStaffPassword);

  const access = useQuery({ queryKey: ["my-access"], queryFn: () => fetchAccess() });
  const isOwner = access.data?.isOwner ?? false;

  const accounts = useQuery({
    queryKey: ["managed-accounts"],
    queryFn: () => fetchAccounts(),
    enabled: isOwner,
  });

  const [form, setForm] = useState({
    email: "",
    fullName: "",
    password: "",
    confirm: "",
    role: "staff" as "admin" | "staff",
  });
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const [disablingUser, setDisablingUser] = useState<ManagedAccount | null>(null);
  const [deletingUser, setDeletingUser] = useState<ManagedAccount | null>(null);
  const [resettingUser, setResettingUser] = useState<ManagedAccount | null>(null);
  const [resetPw, setResetPw] = useState("");
  const [resetConfirm, setResetConfirm] = useState("");
  const [resetBusy, setResetBusy] = useState(false);

  const refresh = () => qc.invalidateQueries({ queryKey: ["managed-accounts"] });

  const allAccounts = useMemo(() => accounts.data ?? [], [accounts.data]);

  const metrics = useMemo(() => {
    const staffOrAdmin = allAccounts.filter((a) => a.is_owner || a.role !== "customer").length;
    const active = allAccounts.filter((a) => a.account_status === "active").length;
    const inactive = allAccounts.filter((a) => a.account_status !== "active").length;
    return {
      total: allAccounts.length,
      staffOrAdmin,
      active,
      inactive,
    };
  }, [allAccounts]);

  const hasFilters = Boolean(search.trim() || roleFilter !== "all" || statusFilter !== "all");

  const filteredAccounts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allAccounts.filter((u) => {
      if (roleFilter === "owner" && !u.is_owner) return false;
      if (roleFilter !== "all" && roleFilter !== "owner" && (u.is_owner || u.role !== roleFilter)) {
        return false;
      }
      if (statusFilter !== "all" && u.account_status !== statusFilter) return false;
      if (!q) return true;
      return [u.full_name, u.email, u.phone].some((v) => v && v.toLowerCase().includes(q));
    });
  }, [allAccounts, search, roleFilter, statusFilter]);

  const staff = useMemo(
    () =>
      filteredAccounts
        .filter((a) => a.is_owner || a.role !== "customer")
        .sort((a, b) => Number(b.is_owner) - Number(a.is_owner)),
    [filteredAccounts],
  );

  const customers = useMemo(
    () => filteredAccounts.filter((a) => !a.is_owner && a.role === "customer"),
    [filteredAccounts],
  );

  function clearFilters() {
    setSearch("");
    setRoleFilter("all");
    setStatusFilter("all");
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);

    if (!form.fullName.trim() || form.fullName.trim().length < 2) {
      const msg = "Enter the staff member's full name (at least 2 characters).";
      setFormError(msg);
      toast.error(msg);
      return;
    }

    const invalid = validateNewPassword(form.password, form.confirm);
    if (invalid) {
      setFormError(invalid);
      toast.error(invalid);
      return;
    }

    setBusy(true);
    try {
      await createFn({
        data: {
          email: form.email,
          password: form.password,
          fullName: form.fullName,
          role: form.role,
        },
      });
      toast.success(`${form.email} can now sign in as ${form.role}.`);
      setForm({ email: "", fullName: "", password: "", confirm: "", role: "staff" });
      refresh();
    } catch (e) {
      const msg = errText(e);
      setFormError(msg);
      toast.error(msg);
    } finally {
      setBusy(false);
    }
  }

  async function changeRole(u: ManagedAccount, role: ManagedRole) {
    if (u.role === role) return;
    setUpdatingId(u.id);
    try {
      await roleFn({ data: { userId: u.id, role } });
      toast.success(`${u.email ?? "Account"} is now ${role}.`);
      refresh();
    } catch (e) {
      toast.error(errText(e));
    } finally {
      setUpdatingId(null);
    }
  }

  async function applyStatus(u: ManagedAccount, status: "active" | "disabled") {
    setUpdatingId(u.id);
    try {
      await statusFn({ data: { userId: u.id, status } });
      toast.success(status === "active" ? "Account re-enabled." : "Account disabled.");
      refresh();
    } catch (e) {
      toast.error(errText(e));
    } finally {
      setUpdatingId(null);
    }
  }

  function requestToggleStatus(u: ManagedAccount) {
    if (u.account_status === "active") {
      setDisablingUser(u);
    } else {
      applyStatus(u, "active");
    }
  }

  async function confirmDisable() {
    if (!disablingUser) return;
    const target = disablingUser;
    setDisablingUser(null);
    await applyStatus(target, "disabled");
  }

  async function confirmDelete() {
    if (!deletingUser) return;
    setUpdatingId(deletingUser.id);
    try {
      await deleteFn({ data: { userId: deletingUser.id } });
      toast.success("Account deleted.");
      refresh();
    } catch (e) {
      toast.error(errText(e));
    } finally {
      setUpdatingId(null);
      setDeletingUser(null);
    }
  }

  async function submitResetPassword(e: React.FormEvent) {
    e.preventDefault();
    if (!resettingUser) return;
    const invalid = validateNewPassword(resetPw, resetConfirm);
    if (invalid) return toast.error(invalid);

    setResetBusy(true);
    try {
      await resetFn({ data: { userId: resettingUser.id, password: resetPw } });
      toast.success("Password updated. Share it securely with the staff member.");
      setResettingUser(null);
      setResetPw("");
      setResetConfirm("");
    } catch (e) {
      toast.error(errText(e));
    } finally {
      setResetBusy(false);
    }
  }

  if (access.isLoading) {
    return <LoadingState title="Loading access permissions…" />;
  }

  if (access.isError) {
    return (
      <div className="space-y-6">
        <PageHeader title="Admin Management" description="Owner-only access directory." />
        <ErrorState
          title="Could not verify owner permissions"
          description={errText(access.error)}
          action={
            <Button variant="outline" onClick={() => access.refetch()}>
              <RefreshCw className="size-4" aria-hidden />
              <span>Retry</span>
            </Button>
          }
        />
      </div>
    );
  }

  if (!isOwner) {
    return (
      <div className="space-y-6">
        <PageHeader title="Admin Management" description="Owner-only area." />
        <EmptyState
          icon={ShieldCheck}
          title="Owner privileges required"
          description="Only the business owner account can create, disable, or remove administrator and staff accounts."
        />
      </div>
    );
  }

  const showCustomersSection = roleFilter === "all" || roleFilter === "customer" || customers.length > 0;
  const showStaffSection = roleFilter !== "customer" || staff.length > 0;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Admin Management"
        description="Provision staff logins, manage administrator roles, suspend portal access, and protect the business owner account."
        action={
          <Button
            type="button"
            variant="outline"
            className="h-9"
            disabled={accounts.isFetching}
            onClick={() => accounts.refetch()}
          >
            <RefreshCw className={cn("size-4", accounts.isFetching && "animate-spin")} aria-hidden />
            <span>Refresh</span>
          </Button>
        }
      />

      {/* Account Overview Metrics */}
      <section aria-label="Account overview metrics" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-md border border-border bg-surface px-4 py-3">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Total Accounts
          </span>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            {accounts.isLoading ? (
              <Skeleton className="h-7 w-12" />
            ) : (
              <span className="font-display text-2xl font-extrabold text-primary tabular-nums">
                {metrics.total}
              </span>
            )}
            <span className="text-[11px] text-muted-foreground">Registered</span>
          </div>
        </div>

        <div className="rounded-md border border-border bg-surface px-4 py-3">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Admins &amp; Staff
          </span>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            {accounts.isLoading ? (
              <Skeleton className="h-7 w-12" />
            ) : (
              <span className="font-display text-2xl font-extrabold text-primary tabular-nums">
                {metrics.staffOrAdmin}
              </span>
            )}
            <span className="text-[11px] text-muted-foreground">Portal operators</span>
          </div>
        </div>

        <div className="rounded-md border border-border bg-surface px-4 py-3">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Active Access
          </span>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            {accounts.isLoading ? (
              <Skeleton className="h-7 w-12" />
            ) : (
              <span className="font-display text-2xl font-extrabold text-success-foreground tabular-nums">
                {metrics.active}
              </span>
            )}
            <span className="text-[11px] text-muted-foreground">Permitted</span>
          </div>
        </div>

        <div
          className={cn(
            "rounded-md border bg-surface px-4 py-3",
            metrics.inactive > 0 ? "border-warning-border bg-warning-surface/35" : "border-border",
          )}
        >
          <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Disabled / Pending
          </span>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            {accounts.isLoading ? (
              <Skeleton className="h-7 w-12" />
            ) : (
              <span
                className={cn(
                  "font-display text-2xl font-extrabold tabular-nums",
                  metrics.inactive > 0 ? "text-warning-foreground" : "text-primary",
                )}
              >
                {metrics.inactive}
              </span>
            )}
            <span className="text-[11px] text-muted-foreground">Restricted</span>
          </div>
        </div>
      </section>

      {/* Provision Staff / Admin Account */}
      <form
        onSubmit={handleCreate}
        className="rounded-lg border border-border bg-surface p-5 sm:p-6"
      >
        <div className="flex flex-col justify-between gap-2 border-b border-border pb-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2.5">
            <div className="flex size-8 items-center justify-center rounded-md border border-border bg-surface-sunken text-brand-steel">
              <UserPlus className="size-4" aria-hidden />
            </div>
            <div>
              <h2 className="font-display text-sm font-bold text-primary">
                Provision staff or administrator account
              </h2>
              <p className="text-xs text-muted-foreground">
                Staff accounts are created exclusively by the Owner; public admin signup is disabled.
              </p>
            </div>
          </div>
        </div>

        {formError && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2 rounded-md border border-danger-border bg-danger-surface px-3.5 py-2.5 text-xs font-medium text-danger-foreground"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
            <span>{formError}</span>
          </div>
        )}

        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="grid gap-1.5">
            <Label htmlFor="new-name">Full name</Label>
            <Input
              id="new-name"
              required
              disabled={busy}
              value={form.fullName}
              onChange={(e) => {
                setForm((f) => ({ ...f, fullName: e.target.value }));
                if (formError) setFormError(null);
              }}
              placeholder="Jane Doe"
            />
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="new-email">Work email</Label>
            <Input
              id="new-email"
              type="email"
              required
              disabled={busy}
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              value={form.email}
              onChange={(e) => {
                setForm((f) => ({ ...f, email: e.target.value }));
                if (formError) setFormError(null);
              }}
              placeholder="staff@izems.com"
            />
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="new-role">Assigned role</Label>
            <Select
              value={form.role}
              disabled={busy}
              onValueChange={(v) => setForm((f) => ({ ...f, role: v as "admin" | "staff" }))}
            >
              <SelectTrigger id="new-role" className="h-10">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="staff">Staff</SelectItem>
                <SelectItem value="admin">Admin</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="new-pw">Temporary password</Label>
            <PasswordField
              id="new-pw"
              disabled={busy}
              value={form.password}
              onChange={(e) => {
                setForm((f) => ({ ...f, password: e.target.value }));
                if (formError) setFormError(null);
              }}
              autoComplete="new-password"
            />
            {form.password && <PasswordStrength password={form.password} />}
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="new-pw2">Confirm password</Label>
            <PasswordField
              id="new-pw2"
              disabled={busy}
              value={form.confirm}
              onChange={(e) => {
                setForm((f) => ({ ...f, confirm: e.target.value }));
                if (formError) setFormError(null);
              }}
              autoComplete="new-password"
            />
          </div>

          <div className="flex items-end">
            <Button
              type="submit"
              disabled={busy}
              className="h-10 w-full bg-brand-cta hover:bg-brand-cta-hover sm:w-auto"
            >
              <UserPlus className="size-4" aria-hidden />
              <span>{busy ? "Creating…" : "Create Account"}</span>
            </Button>
          </div>
        </div>
      </form>

      {/* Search & Filter Bar */}
      <section
        aria-label="Filter user accounts"
        className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-3.5 sm:flex-row sm:items-center sm:p-4"
      >
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <Input
            placeholder="Search accounts by name, email, or phone…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-10 bg-background pl-9 pr-9"
            aria-label="Search accounts"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer rounded p-1 text-muted-foreground hover:text-foreground"
            >
              <X className="size-3.5" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Select value={roleFilter} onValueChange={(v) => setRoleFilter(v as RoleFilter)}>
            <SelectTrigger className="h-10 w-40 bg-background" aria-label="Filter by role">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All roles</SelectItem>
              <SelectItem value="owner">Owner</SelectItem>
              <SelectItem value="admin">Admin</SelectItem>
              <SelectItem value="staff">Staff</SelectItem>
              <SelectItem value="customer">Customer</SelectItem>
            </SelectContent>
          </Select>

          <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as StatusFilter)}>
            <SelectTrigger className="h-10 w-40 bg-background" aria-label="Filter by status">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="disabled">Disabled</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
            </SelectContent>
          </Select>

          {hasFilters && (
            <Button type="button" variant="ghost" size="sm" onClick={clearFilters}>
              Clear filters
            </Button>
          )}
        </div>
      </section>

      {/* Accounts Loading / Error / Lists */}
      {accounts.isError ? (
        <ErrorState
          title="Could not load user accounts"
          description={errText(accounts.error)}
          action={
            <Button variant="outline" onClick={() => accounts.refetch()}>
              <RefreshCw className="size-4" aria-hidden />
              <span>Retry</span>
            </Button>
          }
        />
      ) : !accounts.isLoading && hasFilters && filteredAccounts.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No matching accounts"
          description="Adjust or clear your search term, role filter, or status filter to see all accounts."
          action={
            <Button variant="outline" onClick={clearFilters}>
              Reset filters
            </Button>
          }
        />
      ) : (
        <div className="space-y-8">
          {showStaffSection && (
            <AccountTable
              title="Administrators & Staff"
              description="Personnel authorised to access the administration command centre."
              rows={staff}
              loading={accounts.isLoading}
              updatingId={updatingId}
              hasFilters={hasFilters}
              onClearFilters={clearFilters}
              onRole={changeRole}
              onToggle={requestToggleStatus}
              onDelete={(u) => setDeletingUser(u)}
              onReset={(u) => {
                setResetPw("");
                setResetConfirm("");
                setResettingUser(u);
              }}
            />
          )}

          {showCustomersSection && (
            <AccountTable
              title="Customer Accounts"
              description="Standard non-privileged registered accounts."
              rows={customers}
              loading={accounts.isLoading}
              updatingId={updatingId}
              hasFilters={hasFilters}
              onClearFilters={clearFilters}
              onRole={changeRole}
              onToggle={requestToggleStatus}
              onDelete={(u) => setDeletingUser(u)}
              onReset={(u) => {
                setResetPw("");
                setResetConfirm("");
                setResettingUser(u);
              }}
            />
          )}
        </div>
      )}

      {/* Disable Access Confirmation */}
      <AlertDialog open={!!disablingUser} onOpenChange={(o) => !o && setDisablingUser(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Disable portal access?</AlertDialogTitle>
            <AlertDialogDescription>
              <strong className="font-medium text-foreground">
                {disablingUser?.email ?? "This account"}
              </strong>{" "}
              will be signed out immediately and blocked from accessing the dashboard until re-enabled.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDisable}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Disable account
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete Confirmation AlertDialog */}
      <AlertDialog open={!!deletingUser} onOpenChange={(o) => !o && setDeletingUser(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete account permanently?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently remove{" "}
              <strong className="font-medium text-foreground">
                {deletingUser?.email ?? "this account"}
              </strong>{" "}
              and revoke all access. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete account
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Password Reset Dialog */}
      <Dialog open={!!resettingUser} onOpenChange={(o) => !o && setResettingUser(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Reset account password</DialogTitle>
            <DialogDescription>
              Set a new temporary password for{" "}
              <span className="font-medium text-foreground">{resettingUser?.email}</span>.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={submitResetPassword} className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="reset-pw">New password</Label>
              <PasswordField
                id="reset-pw"
                required
                autoComplete="new-password"
                value={resetPw}
                onChange={(e) => setResetPw(e.target.value)}
              />
              <PasswordStrength password={resetPw} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="reset-pw2">Confirm new password</Label>
              <PasswordField
                id="reset-pw2"
                required
                autoComplete="new-password"
                value={resetConfirm}
                onChange={(e) => setResetConfirm(e.target.value)}
              />
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setResettingUser(null)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={resetBusy}>
                {resetBusy ? "Saving…" : "Save password"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function AccountTable({
  title,
  description,
  rows,
  loading,
  updatingId,
  hasFilters,
  onClearFilters,
  onRole,
  onToggle,
  onDelete,
  onReset,
}: {
  title: string;
  description: string;
  rows: ManagedAccount[];
  loading: boolean;
  updatingId: string | null;
  hasFilters: boolean;
  onClearFilters: () => void;
  onRole: (u: ManagedAccount, role: ManagedRole) => void;
  onToggle: (u: ManagedAccount) => void;
  onDelete: (u: ManagedAccount) => void;
  onReset: (u: ManagedAccount) => void;
}) {
  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h2 className="font-display text-base font-bold text-primary">{title}</h2>
          <p className="text-xs text-muted-foreground">{description}</p>
        </div>
        {!loading && (
          <span className="font-mono text-xs text-muted-foreground tabular-nums">
            {rows.length} {rows.length === 1 ? "account" : "accounts"}
          </span>
        )}
      </div>

      {/* Mobile stacked cards (< md) */}
      <div className="space-y-3 md:hidden">
        {loading &&
          Array.from({ length: 2 }).map((_, i) => (
            <div key={i} className="rounded-lg border border-border bg-surface p-4">
              <Skeleton className="h-5 w-40" />
              <Skeleton className="mt-2 h-4 w-56" />
              <Skeleton className="mt-4 h-9 w-full" />
            </div>
          ))}

        {!loading && rows.length === 0 && (
          <div className="rounded-lg border border-dashed border-border-strong bg-surface px-4 py-8 text-center">
            <Users className="mx-auto size-6 text-muted-foreground/50" aria-hidden />
            <p className="mt-2 text-sm text-muted-foreground">
              {hasFilters ? "No accounts match the active filters." : "No accounts in this group yet."}
            </p>
            {hasFilters && (
              <Button variant="outline" size="sm" className="mt-3" onClick={onClearFilters}>
                Clear filters
              </Button>
            )}
          </div>
        )}

        {rows.map((u) => {
          const busy = updatingId === u.id;
          return (
            <article
              key={u.id}
              className={cn(
                "rounded-lg border bg-surface p-4",
                u.is_owner ? "border-info-border bg-info-surface/20" : "border-border",
              )}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="truncate font-display text-sm font-bold text-primary">
                      {u.full_name || "Unnamed account"}
                    </span>
                    {u.is_owner && (
                      <Badge variant="info" className="gap-1">
                        <ShieldCheck className="size-3" aria-hidden />
                        <span>Owner</span>
                      </Badge>
                    )}
                  </div>
                  <p className="mt-0.5 truncate text-xs text-muted-foreground">{u.email || "—"}</p>
                </div>

                {!u.is_owner ? (
                  <AccountActionsMenu
                    account={u}
                    disabled={busy}
                    onReset={() => onReset(u)}
                    onToggle={() => onToggle(u)}
                    onDelete={() => onDelete(u)}
                  />
                ) : (
                  <span className="inline-flex items-center gap-1 rounded border border-border bg-surface px-2 py-1 font-mono text-[11px] text-muted-foreground">
                    <Lock className="size-3" aria-hidden />
                    <span>Protected</span>
                  </span>
                )}
              </div>

              <div className="mt-3 grid grid-cols-2 gap-3 border-t border-border pt-3 text-xs">
                <div>
                  <span className="block text-[11px] text-muted-foreground">Role</span>
                  {u.is_owner ? (
                    <span className="mt-1 inline-block font-semibold text-primary">Owner</span>
                  ) : (
                    <Select
                      value={u.role}
                      disabled={busy}
                      onValueChange={(v) => onRole(u, v as ManagedRole)}
                    >
                      <SelectTrigger className="mt-1 h-8 w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="admin">Admin</SelectItem>
                        <SelectItem value="staff">Staff</SelectItem>
                        <SelectItem value="customer">Customer</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                </div>

                <div>
                  <span className="block text-[11px] text-muted-foreground">Status</span>
                  <div className="mt-2">
                    <StatusLabel tone={statusTone(u.account_status)}>
                      {humanize(u.account_status)}
                    </StatusLabel>
                  </div>
                </div>

                <div className="col-span-2 flex flex-wrap justify-between gap-2 text-[11px] text-muted-foreground">
                  <span>
                    Last sign-in:{" "}
                    <strong className="font-medium text-foreground">
                      {u.last_sign_in_at ? formatDateTime(u.last_sign_in_at) : "Never"}
                    </strong>
                  </span>
                  <span>Added {formatDate(u.created_at)}</span>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Desktop table (md+) */}
      <div className="hidden overflow-hidden rounded-lg border border-border bg-surface md:block">
        <Table className="min-w-[820px]">
          <TableHeader>
            <TableRow className="bg-surface-sunken/50 hover:bg-surface-sunken/50">
              <TableHead>Account</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Last sign-in</TableHead>
              <TableHead>Created</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading &&
              Array.from({ length: 3 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell colSpan={6}>
                    <Skeleton className="h-7 w-full" />
                  </TableCell>
                </TableRow>
              ))}

            {!loading && rows.length === 0 && (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={6} className="py-10 text-center">
                  <div className="flex flex-col items-center gap-2 text-muted-foreground">
                    <Users className="size-6 opacity-50" aria-hidden />
                    <span className="text-sm">
                      {hasFilters
                        ? "No accounts match the active filters."
                        : "No accounts in this group yet."}
                    </span>
                    {hasFilters && (
                      <Button variant="outline" size="sm" onClick={onClearFilters}>
                        Clear filters
                      </Button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            )}

            {rows.map((u) => {
              const busy = updatingId === u.id;
              return (
                <TableRow
                  key={u.id}
                  className={cn(u.is_owner && "bg-info-surface/20 hover:bg-info-surface/30")}
                >
                  <TableCell>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-primary">
                          {u.full_name || "Unnamed account"}
                        </span>
                        {u.is_owner && (
                          <Badge variant="info" className="gap-1">
                            <ShieldCheck className="size-3" aria-hidden />
                            <span>Owner</span>
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground">{u.email || "—"}</p>
                    </div>
                  </TableCell>

                  <TableCell>
                    {u.is_owner ? (
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary">
                        <ShieldCheck className="size-3.5 text-brand-steel" aria-hidden />
                        <span>Owner</span>
                      </span>
                    ) : (
                      <Select
                        value={u.role}
                        disabled={busy}
                        onValueChange={(v) => onRole(u, v as ManagedRole)}
                      >
                        <SelectTrigger className="h-9 w-32 bg-background">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="admin">Admin</SelectItem>
                          <SelectItem value="staff">Staff</SelectItem>
                          <SelectItem value="customer">Customer</SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  </TableCell>

                  <TableCell>
                    <StatusLabel tone={statusTone(u.account_status)}>
                      {humanize(u.account_status)}
                    </StatusLabel>
                  </TableCell>

                  <TableCell className="font-mono text-xs text-muted-foreground tabular-nums">
                    {u.last_sign_in_at ? formatDateTime(u.last_sign_in_at) : "Never"}
                  </TableCell>

                  <TableCell className="font-mono text-xs text-muted-foreground tabular-nums">
                    {formatDate(u.created_at)}
                  </TableCell>

                  <TableCell className="text-right">
                    {u.is_owner ? (
                      <span className="inline-flex items-center gap-1 font-mono text-[11px] text-muted-foreground">
                        <Lock className="size-3" aria-hidden />
                        <span>Protected</span>
                      </span>
                    ) : (
                      <AccountActionsMenu
                        account={u}
                        disabled={busy}
                        onReset={() => onReset(u)}
                        onToggle={() => onToggle(u)}
                        onDelete={() => onDelete(u)}
                      />
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </section>
  );
}

function AccountActionsMenu({
  account,
  disabled,
  onReset,
  onToggle,
  onDelete,
}: {
  account: ManagedAccount;
  disabled: boolean;
  onReset: () => void;
  onToggle: () => void;
  onDelete: () => void;
}) {
  const isActive = account.account_status === "active";
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={disabled}
          aria-label={`Manage ${account.email ?? account.full_name ?? "account"}`}
          className="h-8 px-2.5"
        >
          <MoreHorizontal className="size-4" aria-hidden />
          <span className="sr-only sm:not-sr-only sm:ml-1">Actions</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuItem onClick={onReset}>
          <KeyRound aria-hidden />
          <span>Reset password</span>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={onToggle}>
          {isActive ? <Ban aria-hidden /> : <CheckCircle2 aria-hidden />}
          <span>{isActive ? "Disable access" : "Re-enable access"}</span>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={onDelete}
          className="text-destructive focus:bg-destructive/10 focus:text-destructive"
        >
          <Trash2 aria-hidden />
          <span>Delete account</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}