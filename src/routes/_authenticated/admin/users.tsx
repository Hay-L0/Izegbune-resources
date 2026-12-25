import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { ShieldCheck, Trash2, KeyRound, UserPlus, Ban, CheckCircle2, Users } from "lucide-react";
import { PageHeader } from "@/components/admin/AdminShell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState, LoadingState, StatusLabel } from "@/components/ui/states";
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
  type ManagedAccount,
  type ManagedRole,
} from "@/lib/admin-users.functions";

export const Route = createFileRoute("/_authenticated/admin/users")({
  component: UsersAdmin,
});

function errText(e: unknown) {
  return e instanceof Error ? e.message : "Something went wrong.";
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
  const [busy, setBusy] = useState(false);

  // Dialog & AlertDialog state replacing window.confirm / window.prompt
  const [deletingUser, setDeletingUser] = useState<ManagedAccount | null>(null);
  const [resettingUser, setResettingUser] = useState<ManagedAccount | null>(null);
  const [resetPw, setResetPw] = useState("");
  const [resetConfirm, setResetConfirm] = useState("");
  const [resetBusy, setResetBusy] = useState(false);

  const refresh = () => qc.invalidateQueries({ queryKey: ["managed-accounts"] });

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    const invalid = validateNewPassword(form.password, form.confirm);
    if (invalid) return toast.error(invalid);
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
      toast.error(errText(e));
    } finally {
      setBusy(false);
    }
  }

  async function changeRole(u: ManagedAccount, role: ManagedRole) {
    try {
      await roleFn({ data: { userId: u.id, role } });
      toast.success(`${u.email ?? "Account"} is now ${role}.`);
      refresh();
    } catch (e) {
      toast.error(errText(e));
    }
  }

  async function toggleStatus(u: ManagedAccount) {
    const status = u.account_status === "active" ? "disabled" : "active";
    try {
      await statusFn({ data: { userId: u.id, status } });
      toast.success(status === "active" ? "Account re-enabled." : "Account disabled.");
      refresh();
    } catch (e) {
      toast.error(errText(e));
    }
  }

  async function confirmDelete() {
    if (!deletingUser) return;
    try {
      await deleteFn({ data: { userId: deletingUser.id } });
      toast.success("Account deleted.");
      refresh();
    } catch (e) {
      toast.error(errText(e));
    } finally {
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

  if (!isOwner) {
    return (
      <div>
        <PageHeader title="Admin Management" description="Owner-only area." />
        <EmptyState
          icon={ShieldCheck}
          title="Owner privileges required"
          description="Only the business owner account can create, disable, or remove administrator and staff accounts."
        />
      </div>
    );
  }

  const staff = (accounts.data ?? []).filter((a) => a.role !== "customer");
  const customers = (accounts.data ?? []).filter((a) => a.role === "customer");

  return (
    <div>
      <PageHeader
        title="Admin Management"
        description="Create staff logins, change roles, disable access, and remove accounts. Nobody can grant themselves admin access."
      />

      <form
        onSubmit={handleCreate}
        className="mb-8 grid gap-4 rounded-xl border border-border bg-card p-5 sm:p-6"
      >
        <div className="flex items-center gap-2 border-b border-border pb-3">
          <UserPlus className="size-4 text-brand-steel" aria-hidden />
          <h2 className="font-display text-sm font-bold text-primary">Create a staff / admin account</h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="grid gap-2">
            <Label htmlFor="new-name">Full name</Label>
            <Input
              id="new-name"
              required
              value={form.fullName}
              onChange={(e) => setForm((f) => ({ ...f, fullName: e.target.value }))}
              placeholder="Jane Doe"
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="new-email">Email</Label>
            <Input
              id="new-email"
              type="email"
              required
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              placeholder="staff@izems.com"
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="new-pw">Password</Label>
            <PasswordField
              id="new-pw"
              value={form.password}
              onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
              autoComplete="new-password"
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="new-pw2">Confirm password</Label>
            <PasswordField
              id="new-pw2"
              value={form.confirm}
              onChange={(e) => setForm((f) => ({ ...f, confirm: e.target.value }))}
              autoComplete="new-password"
            />
          </div>
          <div className="grid gap-2">
            <Label>Role</Label>
            <Select
              value={form.role}
              onValueChange={(v) => setForm((f) => ({ ...f, role: v as "admin" | "staff" }))}
            >
              <SelectTrigger className="h-10">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="staff">Staff</SelectItem>
                <SelectItem value="admin">Admin</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-end">
            <Button type="submit" disabled={busy} className="w-full sm:w-auto">
              {busy ? "Creating…" : "Create account"}
            </Button>
          </div>
        </div>
      </form>

      <AccountTable
        title="Administrators & staff"
        rows={staff}
        loading={accounts.isLoading}
        onRole={changeRole}
        onToggle={toggleStatus}
        onDelete={(u) => setDeletingUser(u)}
        onReset={(u) => {
          setResetPw("");
          setResetConfirm("");
          setResettingUser(u);
        }}
      />
      <div className="h-8" />
      <AccountTable
        title="Customer accounts"
        rows={customers}
        loading={accounts.isLoading}
        onRole={changeRole}
        onToggle={toggleStatus}
        onDelete={(u) => setDeletingUser(u)}
        onReset={(u) => {
          setResetPw("");
          setResetConfirm("");
          setResettingUser(u);
        }}
      />

      {/* Delete confirmation AlertDialog (replaces window.confirm) */}
      <AlertDialog open={!!deletingUser} onOpenChange={(o) => !o && setDeletingUser(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete account permanently?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently remove {deletingUser?.email ?? "this account"} and revoke all
              access. This cannot be undone.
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

      {/* Password reset Dialog (replaces window.prompt) */}
      <Dialog open={!!resettingUser} onOpenChange={(o) => !o && setResettingUser(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Reset staff password</DialogTitle>
            <DialogDescription>
              Set a new password for{" "}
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
  rows,
  loading,
  onRole,
  onToggle,
  onDelete,
  onReset,
}: {
  title: string;
  rows: ManagedAccount[];
  loading: boolean;
  onRole: (u: ManagedAccount, role: ManagedRole) => void;
  onToggle: (u: ManagedAccount) => void;
  onDelete: (u: ManagedAccount) => void;
  onReset: (u: ManagedAccount) => void;
}) {
  return (
    <section>
      <h2 className="mb-3 font-mono text-xs font-semibold uppercase tracking-[0.06em] text-muted-foreground">
        {title}
      </h2>
      <div className="overflow-hidden rounded-xl border border-border bg-card">
        <Table className="min-w-[820px]">
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Last sign-in</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading &&
              Array.from({ length: 3 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell colSpan={6}>
                    <Skeleton className="h-6 w-full" />
                  </TableCell>
                </TableRow>
              ))}
            {!loading && rows.length === 0 && (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={6} className="py-10 text-center">
                  <div className="flex flex-col items-center gap-2 text-muted-foreground">
                    <Users className="size-6 opacity-50" aria-hidden />
                    <span>No accounts in this group yet.</span>
                  </div>
                </TableCell>
              </TableRow>
            )}
            {rows.map((u) => (
              <TableRow key={u.id}>
                <TableCell className="font-medium text-primary">
                  <span className="flex items-center gap-2">
                    <span>{u.full_name || "—"}</span>
                    {u.is_owner && <Badge variant="info">Owner</Badge>}
                  </span>
                </TableCell>
                <TableCell className="text-muted-foreground">{u.email || "—"}</TableCell>
                <TableCell>
                  {u.is_owner ? (
                    <span className="text-muted-foreground">Owner</span>
                  ) : (
                    <Select value={u.role} onValueChange={(v) => onRole(u, v as ManagedRole)}>
                      <SelectTrigger className="h-9 w-32">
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
                  <StatusLabel tone={u.account_status === "active" ? "success" : "danger"}>
                    {u.account_status}
                  </StatusLabel>
                </TableCell>
                <TableCell className="text-xs text-muted-foreground">
                  {u.last_sign_in_at
                    ? new Date(u.last_sign_in_at).toLocaleString("en-NG")
                    : "Never"}
                </TableCell>
                <TableCell>
                  <div className="flex justify-end gap-1">
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => onReset(u)}
                      disabled={u.is_owner}
                      aria-label="Reset password"
                      title="Set a new password"
                    >
                      <KeyRound className="size-4" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => onToggle(u)}
                      disabled={u.is_owner}
                      aria-label={u.account_status === "active" ? "Disable access" : "Re-enable access"}
                      title={u.account_status === "active" ? "Disable access" : "Re-enable access"}
                    >
                      {u.account_status === "active" ? (
                        <Ban className="size-4" />
                      ) : (
                        <CheckCircle2 className="size-4" />
                      )}
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="text-destructive hover:text-destructive"
                      onClick={() => onDelete(u)}
                      disabled={u.is_owner}
                      aria-label="Delete account"
                      title="Delete account"
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </section>
  );
}