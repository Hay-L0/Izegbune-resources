import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Mail, Search, Trash2 } from "lucide-react";
import { supabase } from "@/lib/supabase/client";
import { exportCsv, formatDate } from "@/lib/admin-ui";
import { PageHeader } from "@/components/admin/AdminShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState, ErrorState, StatusLabel } from "@/components/ui/states";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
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

export const Route = createFileRoute("/_authenticated/admin/newsletter")({
  component: NewsletterAdmin,
});

type Sub = { id: string; email: string; is_active: boolean; created_at: string };

function NewsletterAdmin() {
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const [removing, setRemoving] = useState<Sub | null>(null);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["admin-newsletter"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("newsletter_subscribers")
        .select("id,email,is_active,created_at")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as Sub[];
    },
  });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return data ?? [];
    return (data ?? []).filter((s) => s.email.toLowerCase().includes(q));
  }, [data, search]);

  async function toggle(s: Sub) {
    const { error } = await supabase
      .from("newsletter_subscribers")
      .update({ is_active: !s.is_active })
      .eq("id", s.id);
    if (error) return toast.error(error.message);
    qc.invalidateQueries({ queryKey: ["admin-newsletter"] });
  }

  async function confirmRemove() {
    if (!removing) return;
    const { error } = await supabase
      .from("newsletter_subscribers")
      .delete()
      .eq("id", removing.id);
    if (error) {
      toast.error(error.message);
    } else {
      toast.success("Subscriber removed");
      qc.invalidateQueries({ queryKey: ["admin-newsletter"] });
    }
    setRemoving(null);
  }

  function handleExportCsv() {
    if (!filtered.length) return toast.error("Nothing to export");
    exportCsv(
      "izems-subscribers",
      filtered.map((r) => ({
        Email: r.email,
        Status: r.is_active ? "Active" : "Paused",
        Subscribed: formatDate(r.created_at),
      })),
    );
    toast.success("Exported CSV");
  }

  return (
    <div>
      <PageHeader
        title="Newsletter"
        description="Manage subscribers to your newsletter."
        action={
          <Button variant="outline" onClick={handleExportCsv} disabled={!filtered.length}>
            Export CSV
          </Button>
        }
      />

      <div className="mb-4 max-w-sm">
        <div className="relative">
          <Search
            className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <Input
            placeholder="Search subscribers by email…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      {isError ? (
        <ErrorState
          title="Could not load subscribers"
          action={
            <Button variant="outline" onClick={() => refetch()}>
              Retry
            </Button>
          }
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-border bg-card">
          <Table className="min-w-[520px]">
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>Email</TableHead>
                <TableHead>Subscribed</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading &&
                Array.from({ length: 4 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell colSpan={4}>
                      <Skeleton className="h-6 w-full" />
                    </TableCell>
                  </TableRow>
                ))}
              {filtered.map((s) => (
                <TableRow key={s.id}>
                  <TableCell className="font-medium text-primary">{s.email}</TableCell>
                  <TableCell className="tabular-nums text-muted-foreground">
                    {formatDate(s.created_at)}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Switch checked={s.is_active} onCheckedChange={() => toggle(s)} />
                      <StatusLabel tone={s.is_active ? "success" : "neutral"}>
                        {s.is_active ? "Active" : "Paused"}
                      </StatusLabel>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end">
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => setRemoving(s)}
                        aria-label={`Remove ${s.email}`}
                      >
                        <Trash2 className="size-4 text-destructive" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {!isLoading && filtered.length === 0 && (
                <TableRow className="hover:bg-transparent">
                  <TableCell colSpan={4} className="p-6">
                    <EmptyState
                      icon={Mail}
                      title={data?.length ? "No matching subscribers" : "No subscribers yet"}
                      description={
                        data?.length
                          ? "Try a different search filter."
                          : "Subscribers collected from the website footer will appear here."
                      }
                    />
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      )}

      <AlertDialog open={!!removing} onOpenChange={(o) => !o && setRemoving(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove subscriber?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently remove {removing?.email ?? "this email"} from the newsletter
              list.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmRemove}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Remove
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}