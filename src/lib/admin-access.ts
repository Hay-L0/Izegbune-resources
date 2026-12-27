import { supabase } from "@/lib/supabase/client";

export type AdminOperator = {
  id: string;
  email: string | null;
  fullName: string | null;
  isOwner: boolean;
  status: "active" | "disabled" | "pending";
  roles: string[];
};

export const ADMIN_ACCESS_QUERY_KEY = ["my-admin-access"] as const;

export async function fetchMyAdminAccess(): Promise<AdminOperator | null> {
  const { data: userData } = await supabase.auth.getUser();
  const user = userData.user;
  if (!user) return null;

  const [{ data: profile }, { data: rolesData }] = await Promise.all([
    supabase
      .from("profiles")
      .select("full_name,email,is_owner,account_status")
      .eq("id", user.id)
      .maybeSingle(),
    supabase.from("user_roles").select("role").eq("user_id", user.id),
  ]);

  const roles = (rolesData ?? []).map((r) => r.role);
  const status = (profile?.account_status ?? "active") as "active" | "disabled" | "pending";

  return {
    id: user.id,
    email: profile?.email ?? user.email ?? null,
    fullName:
      profile?.full_name ??
      ((user.user_metadata?.full_name as string | undefined) || null),
    isOwner: Boolean(profile?.is_owner),
    status,
    roles,
  };
}
