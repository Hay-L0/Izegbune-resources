import { Activity, Bell, CheckCheck } from "lucide-react";
import { formatDateTime, humanize } from "@/lib/admin-ui";
import { DashboardEmptyState } from "@/components/admin/dashboard/DashboardEmptyState";
import { DashboardSectionHeader } from "@/components/admin/dashboard/DashboardSectionHeader";
import { StatusIndicator } from "@/components/admin/dashboard/StatusIndicator";
import { cn } from "@/lib/utils";

export type ActivityEntry = {
  id: string;
  action: string;
  description: string | null;
  actor_name: string | null;
  entity_type: string | null;
  created_at: string;
};

export type NotificationEntry = {
  id: string;
  title: string;
  body: string | null;
  is_read: boolean;
  created_at: string;
};

export function RecentActivity({
  activity,
  notifications,
  markingRead,
  onMarkAllRead,
}: {
  activity: ActivityEntry[];
  notifications: NotificationEntry[];
  markingRead: boolean;
  onMarkAllRead: () => void;
}) {
  const hasUnread = notifications.some((n) => !n.is_read);

  return (
    <section aria-labelledby="section-activity-stream" className="space-y-4">
      <DashboardSectionHeader
        index="04. Audit & Alerts"
        title="Activity Log & Notifications"
        description="Chronological record of recent operator actions alongside system notices."
      />

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* 7-col Editorial Activity Timeline */}
        <div className="rounded-lg border border-border bg-surface p-5 xl:col-span-7">
          <div className="mb-4 flex items-center justify-between gap-2 border-b border-border pb-3">
            <div className="flex items-center gap-2">
              <Activity className="size-4 text-brand-steel" aria-hidden />
              <h3 className="font-display text-sm font-bold text-primary">
                Recent Operator Activity
              </h3>
            </div>
            <span className="font-mono text-xs tabular-nums text-muted-foreground">
              {activity.length} latest
            </span>
          </div>

          {activity.length === 0 ? (
            <DashboardEmptyState
              icon={Activity}
              title="No activity recorded yet"
              description="Inventory updates, quote actions, and product changes appear here chronologically."
            />
          ) : (
            <ol className="relative space-y-4 pl-5 before:absolute before:bottom-2 before:left-[7px] before:top-2 before:w-px before:bg-border">
              {activity.map((a) => (
                <li key={a.id} className="relative">
                  <span
                    aria-hidden="true"
                    className="absolute -left-5 top-1.5 flex size-3.5 items-center justify-center rounded-full border border-brand-steel bg-surface"
                  >
                    <span className="size-1.5 rounded-full bg-brand-cta" />
                  </span>

                  <div className="flex flex-col justify-between gap-1 sm:flex-row sm:items-baseline sm:gap-4">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-foreground">
                        {a.description || humanize(a.action)}
                      </p>
                      <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground">
                        {a.actor_name && <span>{a.actor_name}</span>}
                        {a.actor_name && a.entity_type && <span aria-hidden="true">·</span>}
                        {a.entity_type && (
                          <span className="capitalize">{humanize(a.entity_type)}</span>
                        )}
                      </p>
                    </div>
                    <time
                      dateTime={a.created_at}
                      className="shrink-0 font-mono text-[11px] tabular-nums text-muted-foreground"
                    >
                      {formatDateTime(a.created_at)}
                    </time>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </div>

        {/* 5-col Notifications Feed */}
        <div className="rounded-lg border border-border bg-surface p-5 xl:col-span-5">
          <div className="mb-4 flex items-center justify-between gap-2 border-b border-border pb-3">
            <div className="flex items-center gap-2">
              <Bell className="size-4 text-brand-steel" aria-hidden />
              <h3 className="font-display text-sm font-bold text-primary">
                System Notifications
              </h3>
            </div>
            {hasUnread && (
              <button
                type="button"
                disabled={markingRead}
                onClick={onMarkAllRead}
                className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-brand-steel transition-colors hover:text-brand hover:underline disabled:opacity-50"
              >
                <CheckCheck className="size-3.5" aria-hidden />
                <span>{markingRead ? "Updating…" : "Mark all read"}</span>
              </button>
            )}
          </div>

          {notifications.length === 0 ? (
            <DashboardEmptyState
              icon={Bell}
              title="No notifications yet"
              description="System alerts, dispatch reminders, and customer events will populate this feed."
            />
          ) : (
            <ul className="divide-y divide-border">
              {notifications.map((n) => (
                <li
                  key={n.id}
                  className={cn(
                    "-mx-2 rounded-md px-3 py-3 transition-colors",
                    !n.is_read && "bg-info-surface/40",
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-semibold text-primary">{n.title}</p>
                    {!n.is_read && <StatusIndicator tone="info" label="Unread" />}
                  </div>
                  {n.body && (
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{n.body}</p>
                  )}
                  <p className="mt-1.5 font-mono text-[11px] tabular-nums text-muted-foreground">
                    {formatDateTime(n.created_at)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
