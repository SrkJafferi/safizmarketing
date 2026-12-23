import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { getUserActiveSubscription, requireApiUser } from "@/lib/auth";
import { getPackagePlan, PACKAGES } from "@/lib/packages";
import { sendPackageRequestEmail } from "@/lib/email/resend";

const upgradeSchema = z.object({
    package_id: z.enum(["basic", "pro", "business"]),
    payment_method: z.enum(["free", "bank_transfer", "jazzcash", "easypaisa"]).default("bank_transfer"),
    payment_reference: z.string().trim().max(120).optional().default(""),
    payment_notes: z.string().trim().max(500).optional().default(""),
});

export async function GET() {
    const supabase = await createClient();
    const { data: pkgs } = await supabase
        .from("packages")
        .select("*")
        .order("sort_order", { ascending: true });

    const {
        data: { user },
    } = await supabase.auth.getUser();

    let current = null;
    if (user) {
        current = await getUserActiveSubscription(user.id);
    }

    return NextResponse.json({
        packages: pkgs?.length ? pkgs : PACKAGES,
        current,
    });
}

export async function POST(request: Request) {
    const auth = await requireApiUser();
    if ("error" in auth) return auth.error;
    const { user, profile } = auth;

    let raw: unknown;
    try {
        raw = await request.json();
    } catch {
        return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
    }

    const parsed = upgradeSchema.safeParse(raw);
    if (!parsed.success) {
        return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid package request." }, { status: 400 });
    }

    const input = parsed.data;
    const plan = getPackagePlan(input.package_id);
    const supabase = await createClient();

    if (input.package_id === "basic") {
        // Free Basic activates immediately
        const { data, error } = await supabase
            .from("subscriptions")
            .insert({
                user_id: user.id,
                package_id: "basic",
                status: "active",
                price_pkr: 0,
                payment_method: "free",
            })
            .select("*")
            .single();
        if (error) return NextResponse.json({ error: error.message }, { status: 500 });
        return NextResponse.json({ subscription: data, message: "Free Basic package activated." });
    }

    const { data, error } = await supabase
        .from("subscriptions")
        .insert({
            user_id: user.id,
            package_id: input.package_id,
            status: "pending_payment",
            price_pkr: plan.pricePkr,
            payment_method: input.payment_method === "free" ? "bank_transfer" : input.payment_method,
            payment_reference: input.payment_reference || null,
            payment_notes: input.payment_notes || null,
        })
        .select("*")
        .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    // Upgrade buyer -> seller automatically when subscribing to Pro/Business
    if (profile?.role === "buyer") {
        await supabase.from("profiles").update({ role: "seller" }).eq("id", user.id);
    }

    sendPackageRequestEmail({
        userEmail: profile?.email || user.email || "",
        userName: profile?.full_name || "Seller",
        packageName: plan.name,
        pricePkr: plan.pricePkr,
        paymentMethod: input.payment_method,
        paymentReference: input.payment_reference,
    }).catch(() => {});

    return NextResponse.json(
        {
            subscription: data,
            message: `Your ${plan.name} (Rs ${plan.pricePkr.toLocaleString("en-PK")}/month) request has been submitted. It will be activated once verified by our admin team.`,
        },
        { status: 201 },
    );
}
