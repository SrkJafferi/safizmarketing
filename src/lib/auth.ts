import "server-only";
import { cache } from "react";
import { createClient, isSupabaseServerConfigured } from "@/lib/supabase/server";
import type { ProfileRow, SubscriptionRow, PackageRow } from "@/types/database";
import { getPackagePlan } from "@/lib/packages";

export const getCurrentUser = cache(async () => {
    if (!isSupabaseServerConfigured()) return null;
    try {
        const supabase = await createClient();
        const {
            data: { user },
        } = await supabase.auth.getUser();
        return user ?? null;
    } catch {
        return null;
    }
});

export const getCurrentProfile = cache(async (): Promise<ProfileRow | null> => {
    const user = await getCurrentUser();
    if (!user) return null;

    const supabase = await createClient();
    const { data } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .maybeSingle();

    if (data) return data as ProfileRow;

    // Fallback DTO if trigger hasn't populated yet
    return {
        id: user.id,
        email: user.email || "",
        full_name: (user.user_metadata?.full_name as string) || user.email?.split("@")[0] || "Member",
        phone: (user.user_metadata?.phone as string) || null,
        role: (user.user_metadata?.role === "seller" ? "seller" : "buyer") as ProfileRow["role"],
        company_name: (user.user_metadata?.company_name as string) || null,
        bio: null,
        avatar_url: null,
        is_verified: false,
        created_at: user.created_at,
        updated_at: user.created_at,
    };
});

export const getUserActiveSubscription = cache(
    async (
        userId: string,
    ): Promise<{
        subscription: SubscriptionRow | null;
        pendingSubscription: SubscriptionRow | null;
        packageInfo: PackageRow;
    }> => {
        const defaultPlan = getPackagePlan("basic");
        const fallbackPkg: PackageRow = {
            id: defaultPlan.id,
            name: defaultPlan.name,
            tagline: defaultPlan.tagline,
            price_pkr: defaultPlan.pricePkr,
            billing_cycle: defaultPlan.billingCycle,
            max_listings: defaultPlan.maxListings,
            featured_listings: defaultPlan.featuredListings,
            allow_video: defaultPlan.allowVideo,
            allow_floor_plans: defaultPlan.allowFloorPlans,
            allow_projects: defaultPlan.allowProjects,
            priority_support: defaultPlan.prioritySupport,
            features: defaultPlan.features,
            is_popular: defaultPlan.isPopular,
            sort_order: 1,
        };

        if (!isSupabaseServerConfigured()) {
            return { subscription: null, pendingSubscription: null, packageInfo: fallbackPkg };
        }

        const supabase = await createClient();
        const { data: subs } = await supabase
            .from("subscriptions")
            .select("*, packages(*)")
            .eq("user_id", userId)
            .order("created_at", { ascending: false });

        const list = (subs ?? []) as (SubscriptionRow & { packages?: PackageRow })[];
        const active = list.find((s) => s.status === "active" && (!s.expires_at || new Date(s.expires_at) > new Date())) ?? null;
        const pending = list.find((s) => s.status === "pending_payment") ?? null;

        return {
            subscription: active,
            pendingSubscription: pending,
            packageInfo: active?.packages ?? fallbackPkg,
        };
    },
);

export async function requireApiUser() {
    const user = await getCurrentUser();
    if (!user) return { error: Response.json({ error: "Please log in first." }, { status: 401 }) };
    const profile = await getCurrentProfile();
    return { user, profile };
}

export async function requireApiAdmin() {
    const user = await getCurrentUser();
    if (!user) return { error: Response.json({ error: "Authentication required." }, { status: 401 }) };
    const profile = await getCurrentProfile();
    if (!profile || profile.role !== "admin") {
        return { error: Response.json({ error: "Admin access required." }, { status: 403 }) };
    }
    return { user, profile };
}
