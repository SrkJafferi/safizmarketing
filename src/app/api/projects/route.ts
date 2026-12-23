import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { getUserActiveSubscription, requireApiUser } from "@/lib/auth";
import { slugify } from "@/lib/categories";

const mediaSchema = z.object({
    src: z.string().min(1),
    alt: z.string().default("Project media"),
    width: z.number().default(1400),
    height: z.number().default(1000),
});

const projectSchema = z.object({
    name: z.string().trim().min(2).max(160),
    city: z.string().trim().min(2).max(80).default("Islamabad"),
    area: z.string().trim().min(1).max(120),
    address: z.string().trim().max(240).optional().default(""),
    developer_id: z.string().trim().nullable().optional(),
    project_type: z.string().trim().default("Mixed-use"),
    categories: z.array(z.string()).optional().default([]),
    overview: z.string().trim().max(400).optional().default(""),
    description: z.array(z.string()).optional().default([]),
    cover: mediaSchema.nullable().optional(),
    gallery: z.array(mediaSchema).optional().default([]),
    floor_plans: z.array(mediaSchema).optional().default([]),
    location_map: mediaSchema.nullable().optional(),
    amenities: z.array(z.string()).optional().default([]),
    payment_plan: z
        .object({
            downPercent: z.number(),
            count: z.number(),
            frequency: z.literal("quarterly"),
            source: z.string().default(""),
            sourceLabel: z.string().default("Developer payment plan"),
            note: z.string().optional(),
        })
        .nullable()
        .optional(),
    brochure: z.string().trim().nullable().optional(),
    featured: z.boolean().optional().default(false),
    status: z.enum(["draft", "pending", "published", "archived"]).optional().default("published"),
});

export async function GET(request: Request) {
    const supabase = await createClient();
    const { searchParams } = new URL(request.url);
    const mine = searchParams.get("mine") === "1";

    let query = supabase
        .from("projects")
        .select("*")
        .order("featured", { ascending: false })
        .order("created_at", { ascending: false });

    if (mine) {
        const {
            data: { user },
        } = await supabase.auth.getUser();
        if (!user) return NextResponse.json({ error: "Authentication required" }, { status: 401 });
        query = query.eq("owner_id", user.id);
    } else {
        query = query.eq("status", "published");
    }

    const { data, error } = await query;
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ projects: data ?? [] });
}

export async function POST(request: Request) {
    const auth = await requireApiUser();
    if ("error" in auth) return auth.error;
    const { user, profile } = auth;

    const isAdmin = profile?.role === "admin";
    if (!isAdmin) {
        const { packageInfo } = await getUserActiveSubscription(user.id);
        if (!packageInfo.allow_projects) {
            return NextResponse.json(
                {
                    error: "Dedicated Project pages are only available on the Business package (Rs 1,500/month). Please upgrade to continue.",
                    code: "PLAN_REQUIRED",
                },
                { status: 403 },
            );
        }
    }

    let body: unknown;
    try {
        body = await request.json();
    } catch {
        return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
    }

    const parsed = projectSchema.safeParse(body);
    if (!parsed.success) {
        return NextResponse.json({ error: parsed.error.issues[0]?.message || "Validation error." }, { status: 400 });
    }

    const input = parsed.data;
    const supabase = await createClient();
    const baseSlug = slugify(input.name);
    const slug = `${baseSlug}-${Math.random().toString(36).slice(2, 6)}`;

    const { data, error } = await supabase
        .from("projects")
        .insert({
            id: slug,
            slug,
            owner_id: user.id,
            developer_id: input.developer_id || null,
            name: input.name,
            city: input.city,
            area: input.area,
            address: input.address || `${input.area}, ${input.city}`,
            project_type: input.project_type,
            categories: input.categories,
            overview: input.overview,
            description: input.description,
            cover: input.cover ?? {
                src: "/images/hero-residence.jpg",
                alt: input.name,
                width: 1400,
                height: 1000,
            },
            gallery: input.gallery,
            floor_plans: input.floor_plans,
            location_map: input.location_map ?? null,
            amenities: input.amenities,
            payment_plan: input.payment_plan ?? null,
            brochure: input.brochure || null,
            featured: isAdmin ? input.featured : false,
            status: isAdmin ? input.status : "published",
        })
        .select("*")
        .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ project: data }, { status: 201 });
}
