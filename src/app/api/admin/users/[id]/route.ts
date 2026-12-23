import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { requireApiAdmin } from "@/lib/auth";
import { getPackagePlan } from "@/lib/packages";

const userUpdateSchema = z.object({
    full_name: z.string().trim().min(2).max(120).optional(),
    phone: z.string().trim().max(40).nullable().optional(),
    company_name: z.string().trim().max(120).nullable().optional(),
    bio: z.string().trim().max(600).nullable().optional(),
    role: z.enum(["buyer", "seller", "admin"]).optional(),
    is_verified: z.boolean().optional(),
    assign_package_id: z.enum(["basic", "pro", "business"]).optional(),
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

    const parsed = userUpdateSchema.safeParse(raw);
    if (!parsed.success) {
        return NextResponse.json(
            { error: parsed.error.issues[0]?.message || "Invalid payload." },
            { status: 400 },
        );
    }

    const { assign_package_id, ...profilePatch } = parsed.data;
    const supabase = await createClient();

    let updatedProfile = null;
    if (Object.keys(profilePatch).length > 0) {
        const { data, error } = await supabase
            .from("profiles")
            .update(profilePatch)
            .eq("id", id)
            .select("*")
            .single();

        if (error) return NextResponse.json({ error: error.message }, { status: 500 });
        updatedProfile = data;
    } else {
        const { data } = await supabase.from("profiles").select("*").eq("id", id).single();
        updatedProfile = data;
    }

    if (assign_package_id) {
        const plan = getPackagePlan(assign_package_id);
        await supabase
            .from("subscriptions")
            .update({ status: "expired" })
            .eq("user_id", id)
            .eq("status", "active");

        const expiresAt =
            assign_package_id === "basic"
                ? null
                : new Date(Date.now() + 30 * 86400 * 1000).toISOString();

        await supabase.from("subscriptions").insert({
            user_id: id,
            package_id: assign_package_id,
            status: "active",
            price_pkr: plan.pricePkr,
            payment_method: "manual",
            payment_notes: "Assigned by admin",
            expires_at: expiresAt,
            approved_by: auth.user.id,
            approved_at: new Date().toISOString(),
        });
    }

    return NextResponse.json({ profile: updatedProfile, assigned_package_id: assign_package_id });
}
