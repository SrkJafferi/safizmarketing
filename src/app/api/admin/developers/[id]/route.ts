import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { requireApiAdmin } from "@/lib/auth";

const mediaSchema = z.object({
    src: z.string().min(1),
    alt: z.string().default("Developer logo"),
    width: z.number().default(340),
    height: z.number().default(300),
});

const patchSchema = z.object({
    name: z.string().trim().min(2).max(160).optional(),
    location: z.string().trim().max(160).optional(),
    overview: z.string().trim().max(500).optional(),
    description: z.array(z.string()).optional(),
    logo: mediaSchema.nullable().optional(),
    website: z.string().trim().max(240).nullable().optional(),
    phone: z.string().trim().max(40).nullable().optional(),
    email: z.string().trim().max(160).nullable().optional(),
    owner_id: z.string().uuid().nullable().optional(),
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

    const parsed = patchSchema.safeParse(raw);
    if (!parsed.success) {
        return NextResponse.json(
            { error: parsed.error.issues[0]?.message || "Invalid payload." },
            { status: 400 },
        );
    }

    const supabase = await createClient();
    const { data, error } = await supabase
        .from("developers")
        .update(parsed.data)
        .eq("id", id)
        .select("*")
        .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ developer: data });
}

export async function DELETE(
    _request: Request,
    { params }: { params: Promise<{ id: string }> },
) {
    const auth = await requireApiAdmin();
    if ("error" in auth) return auth.error;
    const { id } = await params;

    const supabase = await createClient();
    const { error } = await supabase.from("developers").delete().eq("id", id);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ deleted: true });
}
