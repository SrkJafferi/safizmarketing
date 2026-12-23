import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { getUserActiveSubscription, requireApiUser } from "@/lib/auth";

const updateProfileSchema = z.object({
    full_name: z.string().trim().min(2).max(120).optional(),
    phone: z.string().trim().max(40).nullable().optional(),
    company_name: z.string().trim().max(120).nullable().optional(),
    bio: z.string().trim().max(600).nullable().optional(),
    role: z.enum(["buyer", "seller"]).optional(),
});

export async function GET() {
    const auth = await requireApiUser();
    if ("error" in auth) return auth.error;
    const sub = await getUserActiveSubscription(auth.user.id);
    return NextResponse.json({ profile: auth.profile, subscription: sub });
}

export async function PATCH(request: Request) {
    const auth = await requireApiUser();
    if ("error" in auth) return auth.error;

    let raw: unknown;
    try {
        raw = await request.json();
    } catch {
        return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
    }

    const parsed = updateProfileSchema.safeParse(raw);
    if (!parsed.success) {
        return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid data." }, { status: 400 });
    }

    const patch: Record<string, unknown> = { ...parsed.data };
    // Never allow admin to accidentally downgrade via profile form
    if (auth.profile?.role === "admin") {
        delete patch.role;
    }

    const supabase = await createClient();
    const { data, error } = await supabase
        .from("profiles")
        .update(patch)
        .eq("id", auth.user.id)
        .select("*")
        .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ profile: data });
}
