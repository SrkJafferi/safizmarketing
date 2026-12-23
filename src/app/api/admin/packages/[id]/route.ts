import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { requireApiAdmin } from "@/lib/auth";

const packageUpdateSchema = z.object({
    name: z.string().trim().min(2).max(80).optional(),
    tagline: z.string().trim().max(240).optional(),
    price_pkr: z.number().int().min(0).max(1000000).optional(),
    billing_cycle: z.enum(["free", "monthly", "yearly"]).optional(),
    max_listings: z.number().int().min(1).max(10000).optional(),
    featured_listings: z.number().int().min(0).max(1000).optional(),
    allow_video: z.boolean().optional(),
    allow_floor_plans: z.boolean().optional(),
    allow_projects: z.boolean().optional(),
    priority_support: z.boolean().optional(),
    is_popular: z.boolean().optional(),
    features: z.array(z.string().trim().min(1)).optional(),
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
        return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
    }

    const parsed = packageUpdateSchema.safeParse(raw);
    if (!parsed.success) {
        return NextResponse.json(
            { error: parsed.error.issues[0]?.message || "Invalid package data." },
            { status: 400 },
        );
    }

    const supabase = await createClient();
    const { data, error } = await supabase
        .from("packages")
        .update(parsed.data)
        .eq("id", id)
        .select("*")
        .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ package: data });
}
