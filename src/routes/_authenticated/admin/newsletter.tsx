import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Mail, Trash2 } from "lucide-react";
import { supabase } from "@/lib/supabase/client";
import { PageHeader } from "@/components/admin/AdminShell";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState, StatusLabel } from "@/components/ui/states";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export const Route = createFileRoute("/_authenticated/admin/newsletter")({
  component: NewsletterAdmin,
});

type Sub = { id: string; email: string; is_active: boolean; created_at: string };

function NewsletterAdmin() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({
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

  async function toggle(s: Sub) {
    const { error } = await supabase
      .from("newsletter_subscribers")
      .update({ is_active: !s.is_active })
      .eq("id", s.id);
    if (error) return toast.error(error.message);
    qc.invalidateQueries({ queryKey: ["admin-newsletter"] });
  }

  async function remove(id: string) {
    const { error } = await supabase
      .from("newsletter_subscribers")
      .delete()
      .eq("id", id);
    if (error) return toast.error(error.message);
    toast.success("Removed");
    qc.invalidateQueries({ queryKey: ["admin-newsletter"] });
  }

  function exportCsv() {
    const rows = data ?? [];
    const csv = ["email,active,subscribed_at"]
      .concat(rows.map((r) => `${r.email},${r.is_active},${r.created_at}`))
      .join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "izems-subscribers.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div>
      <PageHeader
        title="Newsletter"
        description="Manage subscribers to your newsletter."
        action={
          <Button variant="outline" onClick={exportCsv} disabled={!data?.length}>
            Export CSV
          </Button>
        }
      />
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
            {data?.map((s) => (
              <TableRow key={s.id}>
                <TableCell className="font-medium text-primary">{s.email}</TableCell>
                <TableCell className="text-muted-foreground">
                  {new Date(s.created_at).toLocaleDateString()}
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
                      onClick={() => remove(s.id)}
                      aria-label="Remove"
                    >
                      <Trash2 className="size-4 text-destructive" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {!isLoading && data?.length === 0 && (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={4} className="p-6">
                  <EmptyState
                    icon={Mail}
                    title="No subscribers yet"
                    description="Subscribers collected from the website footer will appear here."
                  />
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}