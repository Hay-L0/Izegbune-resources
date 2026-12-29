import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/lib/supabase/auth-middleware";

/**
 * Clears the warm server-side cache for public site_settings so admin edits
 * appear immediately on the public site without waiting for the TTL to expire.
 */
export const invalidatePublicSettingsCache = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase, userId } = context;
    const [{ data: profile, error: profileError }, { data: roles, error: rolesError }] =
      await Promise.all([
        supabase.from("profiles").select("is_owner").eq("id", userId).maybeSingle(),
        supabase.from("user_roles").select("role").eq("user_id", userId),
      ]);

    if (profileError) throw new Error(profileError.message);
    if (rolesError) throw new Error(rolesError.message);

    const isStaff =
      Boolean(profile?.is_owner) ||
      (roles ?? []).some((r) => r.role === "admin" || r.role === "staff");
    if (!isStaff) {
      throw new Error("Only staff members can refresh public site settings.");
    }

    const { clearCachedSiteSettings } = await import("@/lib/settings-cache.server");
    clearCachedSiteSettings();
    return { ok: true };
  });
