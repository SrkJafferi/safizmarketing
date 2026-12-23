import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { requireApiAdmin } from "@/lib/auth";
import { getPackagePlan } from "@/lib/packages";
import { sendPackageApprovedEmail } from "@/lib/email/resend";

const actionSchema = z.object({
    status: z.enum(["active", "cancelled", "expired"]),
    duration_days: z.number().int().min(1).max(365).optional().default(30),
});

export async function PATCH(
    request: Request,
    { params }: { params: Promise<{ id: string }> },
) {
    const auth = await requireApiAdmin();
    if ("error" in auth) return auth.error;
    const { id } = await params;

    let raw: unknown;
    try {
        raw = await request.json();
    } catch {
        return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
    }

    const parsed = actionSchema.safeParse(raw);
    if (!parsed.success) {
        return NextResponse.json({ error: "Invalid status." }, { status: 400 });
    }

    const supabase = await createClient();
    const { data: sub } = await supabase
        .from("subscriptions")
        .select("*, profiles!subscriptions_user_id_fkey(email, full_name)")
        .eq("id", id)
        .maybeSingle();

    if (!sub) return NextResponse.json({ error: "Subscription not found." }, { status: 404 });

    const now = new Date();
    const expiresAt =
        parsed.data.status === "active" && sub.package_id !== "basic"
            ? new Date(now.getTime() + parsed.data.duration_days * 86400 * 1000).toISOString()
            : sub.expires_at;

    // Deactivate previous active subscriptions if activating a new one
    if (parsed.data.status === "active") {
        await supabase
            .from("subscriptions")
            .update({ status: "expired" })
            .eq("user_id", sub.user_id)
            .eq("status", "active")
            .neq("id", id);
    }

    const { data, error } = await supabase
        .from("subscriptions")
        .update({
            status: parsed.data.status,
            starts_at: parsed.data.status === "active" ? now.toISOString() : sub.starts_at,
            expires_at: expiresAt,
            approved_by: auth.user.id,
            approved_at: now.toISOString(),
        })
        .eq("id", id)
        .select("*")
        .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    if (parsed.data.status === "active") {
        const userInfo = sub.profiles as { email?: string; full_name?: string } | null;
        if (userInfo?.email) {
            sendPackageApprovedEmail({
                userEmail: userInfo.email,
                userName: userInfo.full_name || "Seller",
                packageName: getPackagePlan(sub.package_id).name,
                expiresAt,
            }).catch(() => {});
        }
    }

    return NextResponse.json({ subscription: data });
}
