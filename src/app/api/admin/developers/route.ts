import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { requireApiAdmin } from "@/lib/auth";
import { slugify } from "@/lib/categories";

const mediaSchema = z.object({
    src: z.string().min(1),
    alt: z.string().default("Developer logo"),
    width: z.number().default(340),
    height: z.number().default(300),
});

const developerSchema = z.object({
    name: z.string().trim().min(2).max(160),
    location: z.string().trim().max(160).default("Islamabad, Pakistan"),
    overview: z.string().trim().max(500).optional().default(""),
    description: z.array(z.string()).optional().default([]),
    logo: mediaSchema.nullable().optional(),
    website: z.string().trim().max(240).nullable().optional(),
    phone: z.string().trim().max(40).nullable().optional(),
    email: z.string().trim().max(160).nullable().optional(),
    owner_id: z.string().uuid().nullable().optional(),
});

export async function GET() {
    const supabase = await createClient();
    const { data, error } = await supabase
        .from("developers")
        .select("*")
        .order("created_at", { ascending: true });
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ developers: data ?? [] });
}

export async function POST(request: Request) {
    const auth = await requireApiAdmin();
    if ("error" in auth) return auth.error;

    let raw: unknown;
    try {
        raw = await request.json();
    } catch {
        return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
    }

    const parsed = developerSchema.safeParse(raw);
    if (!parsed.success) {
        return NextResponse.json(
            { error: parsed.error.issues[0]?.message || "Invalid developer data." },
            { status: 400 },
        );
    }

    const input = parsed.data;
    const baseSlug = slugify(input.name) || "developer";
    const slug = `${baseSlug}-${Math.random().toString(36).slice(2, 6)}`;

    const supabase = await createClient();
    const { data, error } = await supabase
        .from("developers")
        .insert({
            id: slug,
            slug,
            name: input.name,
            location: input.location,
            overview: input.overview,
            description: input.description,
            logo: input.logo ?? null,
            website: input.website || null,
            phone: input.phone || null,
            email: input.email || null,
            owner_id: input.owner_id || null,
        })
        .select("*")
        .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ developer: data }, { status: 201 });
}
