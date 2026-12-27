import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Trash2, Mail, MessageSquare, Search } from "lucide-react";
import { supabase } from "@/lib/supabase/client";
import { PageHeader } from "@/components/admin/AdminShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EmptyState, ErrorState, LoadingState, StatusLabel } from "@/components/ui/states";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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

export const Route = createFileRoute("/_authenticated/admin/messages")({
  component: MessagesAdmin,
});

type Msg = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  message: string;
  status: "new" | "read" | "replied" | "archived";
  created_at: string;
};

const msgTone: Record<Msg["status"], "warning" | "info" | "success" | "neutral"> = {
  new: "warning",
  read: "info",
  replied: "success",
  archived: "neutral",
};

function safeMailtoHref(email: string): string {
  return encodeURI(`mailto:${email.trim()}`);
}

function MessagesAdmin() {
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [deleting, setDeleting] = useState<Msg | null>(null);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["admin-messages"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("messages")
        .select("id,name,email,phone,message,status,created_at")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as Msg[];
    },
  });

  const filtered = useMemo(() => {
    let rows = data ?? [];
    if (statusFilter !== "all") {
      rows = rows.filter((m) => m.status === statusFilter);
    }
    const q = search.trim().toLowerCase();
    if (q) {
      rows = rows.filter((m) =>
        [m.name, m.email, m.message].some((v) => v.toLowerCase().includes(q)),
      );
    }
    return rows;
  }, [data, statusFilter, search]);

  async function setStatus(id: string, status: Msg["status"]) {
    const { error } = await supabase
      .from("messages")
      .update({ status })
      .eq("id", id);
    if (error) return toast.error(error.message);
    qc.invalidateQueries({ queryKey: ["admin-messages"] });
  }

  async function confirmRemove() {
    if (!deleting) return;
    const { error } = await supabase.from("messages").delete().eq("id", deleting.id);
    if (error) {
      toast.error(error.message);
    } else {
      toast.success("Message deleted");
      qc.invalidateQueries({ queryKey: ["admin-messages"] });
    }
    setDeleting(null);
  }

  return (
    <div>
      <PageHeader
        title="Messages"
        description="Inquiries submitted through your website contact forms."
      />

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search
            className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <Input
            placeholder="Search by sender, email or message…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-44">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All messages</SelectItem>
            <SelectItem value="new">New</SelectItem>
            <SelectItem value="read">Read</SelectItem>
            <SelectItem value="replied">Replied</SelectItem>
            <SelectItem value="archived">Archived</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {isLoading && <LoadingState title="Loading messages…" />}
      {isError && (
        <ErrorState
          title="Could not load messages"
          action={
            <Button variant="outline" onClick={() => refetch()}>
              Retry
            </Button>
          }
        />
      )}
      {!isLoading && !isError && filtered.length === 0 && (
        <EmptyState
          icon={MessageSquare}
          title={data?.length ? "No matching messages" : "No messages yet"}
          description={
            data?.length
              ? "Adjust your search or status filter."
              : "Customer inquiries sent from the public website will appear here."
          }
        />
      )}
      <div className="grid gap-4">
        {filtered.map((m) => (
          <div key={m.id} className="rounded-xl border border-border bg-card p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <p className="font-bold text-primary">{m.name}</p>
                  <StatusLabel tone={msgTone[m.status]}>{m.status}</StatusLabel>
                </div>
                <div className="mt-1 flex flex-wrap gap-x-4 text-sm text-muted-foreground">
                  <a href={safeMailtoHref(m.email)} className="hover:text-brand">
                    {m.email}
                  </a>
                  {m.phone && <span className="tabular-nums">{m.phone}</span>}
                  <span className="tabular-nums">{new Date(m.created_at).toLocaleString()}</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Select
                  value={m.status}
                  onValueChange={(v) => setStatus(m.id, v as Msg["status"])}
                >
                  <SelectTrigger className="h-9 w-32">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="new">New</SelectItem>
                    <SelectItem value="read">Read</SelectItem>
                    <SelectItem value="replied">Replied</SelectItem>
                    <SelectItem value="archived">Archived</SelectItem>
                  </SelectContent>
                </Select>
                <Button size="icon" variant="ghost" asChild aria-label="Reply">
                  <a href={safeMailtoHref(m.email)}>
                    <Mail className="size-4" />
                  </a>
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => setDeleting(m)}
                  aria-label="Delete message"
                >
                  <Trash2 className="size-4 text-destructive" />
                </Button>
              </div>
            </div>
            <p className="mt-3 whitespace-pre-wrap text-sm text-foreground">{m.message}</p>
          </div>
        ))}
      </div>

      <AlertDialog open={!!deleting} onOpenChange={(o) => !o && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete message?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently remove the inquiry from {deleting?.name ?? "this sender"}.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmRemove}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}