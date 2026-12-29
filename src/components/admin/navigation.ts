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
  FileText,
  type LucideIcon,
} from "lucide-react";
import type { AdminOperator } from "@/lib/admin-access";

export type AdminRoutePath =
  | "/admin"
  | "/admin/quotes"
  | "/admin/orders"
  | "/admin/messages"
  | "/admin/products"
  | "/admin/categories"
  | "/admin/inventory"
  | "/admin/newsletter"
  | "/admin/users"
  | "/admin/account"
  | "/admin/security"
  | "/admin/settings";

export type AdminNavItem = {
  to: AdminRoutePath;
  label: string;
  description: string;
  icon: LucideIcon;
  exact?: boolean;
  ownerOnly?: boolean;
};

export type AdminNavGroup = {
  heading: string;
  items: AdminNavItem[];
};

export const adminNavGroups: AdminNavGroup[] = [
  {
    heading: "Main",
    items: [
      {
        to: "/admin",
        label: "Overview",
        description: "Dashboard summary, key stats, and recent updates",
        icon: LayoutDashboard,
        exact: true,
      },
      {
        to: "/admin/products",
        label: "Products",
        description: "Manage steel and building materials listings",
        icon: Package,
      },
      {
        to: "/admin/categories",
        label: "Categories",
        description: "Organise product categories and sort order",
        icon: Tags,
      },
      {
        to: "/admin/inventory",
        label: "Inventory",
        description: "Monitor stock levels and low-stock thresholds",
        icon: Boxes,
      },
    ],
  },
  {
    heading: "Sales & Inquiries",
    items: [
      {
        to: "/admin/orders",
        label: "Orders",
        description: "Track customer orders and delivery status",
        icon: ClipboardList,
      },
      {
        to: "/admin/quotes",
        label: "Quotes",
        description: "Review and price customer quotation requests",
        icon: FileText,
      },
      {
        to: "/admin/messages",
        label: "Messages",
        description: "Respond to customer contact enquiries",
        icon: MessageSquare,
      },
      {
        to: "/admin/newsletter",
        label: "Newsletter",
        description: "Manage mailing list subscribers",
        icon: Mail,
      },
    ],
  },
  {
    heading: "Administration",
    items: [
      {
        to: "/admin/users",
        label: "Admin Management",
        description: "Manage staff roles and accounts (Owner only)",
        icon: Users,
        ownerOnly: true,
      },
      {
        to: "/admin/account",
        label: "My Account",
        description: "View profile details and update password",
        icon: UserCog,
      },
      {
        to: "/admin/security",
        label: "Security",
        description: "Password controls and reset verification",
        icon: ShieldCheck,
      },
      {
        to: "/admin/settings",
        label: "Settings",
        description: "Manage company details, contact info, and founder profile",
        icon: Settings,
      },
    ],
  },
];

export const allAdminNavItems: AdminNavItem[] = adminNavGroups.flatMap((g) => g.items);

export function isAdminRouteActive(pathname: string, to: string, exact?: boolean): boolean {
  return exact ? pathname === to : pathname === to || pathname.startsWith(to + "/");
}

export function findActiveAdminNav(pathname: string): {
  group: AdminNavGroup;
  item: AdminNavItem;
} {
  for (const group of adminNavGroups) {
    const found = group.items.find((item) => isAdminRouteActive(pathname, item.to, item.exact));
    if (found) return { group, item: found };
  }
  return { group: adminNavGroups[0], item: adminNavGroups[0].items[0] };
}

export function getOperatorInitials(
  name: string | null | undefined,
  email: string | null | undefined,
): string {
  const source = (name || email || "AD").trim();
  const parts = source.split(/[\s.@_-]+/).filter(Boolean);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return source.slice(0, 2).toUpperCase();
}

export function formatOperatorRole(op?: AdminOperator | null): string {
  if (!op) return "Staff";
  if (op.isOwner) return "Owner";
  if (op.roles.includes("admin")) return "Admin";
  return "Staff";
}

export function getTimeGreeting(date = new Date()): string {
  const hour = date.getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}
