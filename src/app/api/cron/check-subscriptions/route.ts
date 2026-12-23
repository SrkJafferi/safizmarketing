import { NextResponse } from "next/server";
import { createAdminClient, isSupabaseAdminConfigured } from "@/lib/supabase/admin";
import { getPackagePlan } from "@/lib/packages";
import { sendSubscriptionExpiryEmail } from "@/lib/email/resend";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
    // Protect with CRON_SECRET if configured in Vercel Environment Variables
    const cronSecret = process.env.CRON_SECRET;
    if (cronSecret) {
        const authHeader = request.headers.get("authorization");
        if (authHeader !== `Bearer ${cronSecret}`) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }
    }

    if (!isSupabaseAdminConfigured()) {
        return NextResponse.json({ ok: false, error: "Supabase admin not configured." }, { status: 500 });
    }

    const sb = createAdminClient();
    const now = new Date();
    const threeDaysAhead = new Date(now.getTime() + 3 * 86400 * 1000);

    const { data: activeSubs, error } = await sb
        .from("subscriptions")
        .select("id, user_id, package_id, expires_at, profiles!subscriptions_user_id_fkey(email, full_name)")
        .eq("status", "active")
        .neq("package_id", "basic")
        .not("expires_at", "is", null);

    if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }

    let expiredCount = 0;
    let remindedCount = 0;

    for (const sub of activeSubs ?? []) {
        if (!sub.expires_at) continue;
        const expiry = new Date(sub.expires_at);
        const profile = sub.profiles as { email?: string; full_name?: string } | null;
        const plan = getPackagePlan(sub.package_id);

        if (expiry <= now) {
            await sb.from("subscriptions").update({ status: "expired" }).eq("id", sub.id);
            await sb.from("subscriptions").insert({
                user_id: sub.user_id,
                package_id: "basic",
                status: "active",
                price_pkr: 0,
                payment_method: "free",
                payment_notes: "Auto-downgraded after expiry",
            });
            expiredCount++;
            if (profile?.email) {
                sendSubscriptionExpiryEmail({
                    userEmail: profile.email,
                    userName: profile.full_name || "Seller",
                    packageName: plan.name,
                    expired: true,
                    expiresAt: sub.expires_at,
                }).catch(() => {});
            }
        } else if (expiry <= threeDaysAhead) {
            remindedCount++;
            if (profile?.email) {
                sendSubscriptionExpiryEmail({
                    userEmail: profile.email,
                    userName: profile.full_name || "Seller",
                    packageName: plan.name,
                    expired: false,
                    expiresAt: sub.expires_at,
                }).catch(() => {});
            }
        }
    }

    return NextResponse.json({
        ok: true,
        checked: (activeSubs ?? []).length,
        expired: expiredCount,
        reminded: remindedCount,
    });
}
