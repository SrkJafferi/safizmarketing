import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { getUserActiveSubscription, requireApiUser } from "@/lib/auth";
import { convertToSqFt, getCategoryMeta, slugify } from "@/lib/categories";
import { sendListingCreatedEmail } from "@/lib/email/resend";

const propertyCreateSchema = z.object({
    title: z.string().trim().min(3, "Title is required").max(160),
    property_category: z.enum([
        "house",
        "apartment",
        "airbnb",
        "villa",
        "penthouse",
        "shop",
        "office",
        "shop-office",
        "plot",
        "commercial",
        "farmhouse",
        "portion",
    ]),
    purpose: z.enum(["sale", "rent", "short_term_rent"]).default("sale"),
    purposes: z.array(z.enum(["sale", "rent", "short_term_rent"])).optional(),
    project_id: z.string().trim().nullable().optional(),
    unit_number: z.string().trim().max(60).optional().default(""),
    city: z.string().trim().min(2).max(80).default("Islamabad"),
    area: z.string().trim().min(1).max(120),
    address: z.string().trim().max(240).optional().default(""),
    floor: z.string().trim().max(60).optional().default(""),
    bedrooms: z.number().int().min(0).max(30).nullable().optional(),
    bathrooms: z.number().int().min(0).max(30).nullable().optional(),
    size_value: z.number().positive().nullable().optional(),
    size_unit: z.enum(["sqft", "marla", "kanal", "sqyd"]).default("sqft"),
    price: z.number().min(0).default(0),
    asking_price: z.number().min(0).nullable().optional(),
    rent_amount: z.number().min(0).nullable().optional(),
    nightly_rate: z.number().min(0).nullable().optional(),
    occupancy_status: z.enum(["vacant", "rented-out"]).nullable().optional(),
    furnished: z.boolean().optional().default(false),
    description: z.string().trim().max(4000).optional().default(""),
    notes: z.string().trim().max(1000).optional().default(""),
    video: z.string().trim().max(500).optional().default(""),
    amenities: z.array(z.string()).optional().default([]),
    category_details: z.record(z.string(), z.unknown()).optional().default({}),
    images: z
        .array(
            z.object({
                src: z.string().min(1),
                alt: z.string().default("Property image"),
                width: z.number().default(1400),
                height: z.number().default(1000),
            }),
        )
        .optional()
        .default([]),
    down_payment: z.number().min(0).nullable().optional(),
    installment_amount: z.number().min(0).nullable().optional(),
    installment_count: z.number().int().min(0).nullable().optional(),
    featured: z.boolean().optional().default(false),
    status: z.enum(["draft", "pending", "published"]).optional().default("published"),
});

export async function GET(request: Request) {
    const supabase = await createClient();
    const { searchParams } = new URL(request.url);
    const mine = searchParams.get("mine") === "1";
    const category = searchParams.get("category");
    const projectId = searchParams.get("project_id");
    const status = searchParams.get("status");

    let query = supabase
        .from("properties")
        .select("*")
        .order("featured", { ascending: false })
        .order("created_at", { ascending: false });

    if (mine) {
        const {
            data: { user },
        } = await supabase.auth.getUser();
        if (!user) return NextResponse.json({ error: "Authentication required" }, { status: 401 });
        query = query.eq("owner_id", user.id);
    } else if (status) {
        query = query.eq("status", status);
    } else {
        query = query.eq("status", "published");
    }

    if (category) query = query.eq("property_category", category);
    if (projectId) query = query.eq("project_id", projectId);

    const { data, error } = await query;
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ properties: data ?? [] });
}

export async function POST(request: Request) {
    const auth = await requireApiUser();
    if ("error" in auth) return auth.error;
    const { user, profile } = auth;

    let body: unknown;
    try {
        body = await request.json();
    } catch {
        return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
    }

    const parsed = propertyCreateSchema.safeParse(body);
    if (!parsed.success) {
        return NextResponse.json(
            { error: parsed.error.issues[0]?.message || "Validation failed.", issues: parsed.error.issues },
            { status: 400 },
        );
    }

    const input = parsed.data;
    const supabase = await createClient();
    const isAdmin = profile?.role === "admin";

    // Enforce listing quota for non-admin sellers
    if (!isAdmin) {
        const { packageInfo } = await getUserActiveSubscription(user.id);
        const { count } = await supabase
            .from("properties")
            .select("id", { count: "exact", head: true })
            .eq("owner_id", user.id)
            .neq("status", "archived");

        if ((count ?? 0) >= packageInfo.max_listings) {
            return NextResponse.json(
                {
                    error: `You have reached the listing limit (${packageInfo.max_listings} listings) for your "${packageInfo.name}" package. Please upgrade to Pro (Rs 1,000/mo) or Business (Rs 1,500/mo).`,
                    code: "QUOTA_EXCEEDED",
                },
                { status: 403 },
            );
        }

        // Auto-promote buyer -> seller when they post a property
        if (profile?.role === "buyer") {
            await supabase.from("profiles").update({ role: "seller" }).eq("id", user.id);
        }
    }

    const catMeta = getCategoryMeta(input.property_category);
    const sizeSqFt =
        input.size_value != null ? convertToSqFt(input.size_value, input.size_unit) : null;

    const baseSlug = slugify(`${input.title}-${input.area}-${input.city}`);
    const uniqueSuffix = Math.random().toString(36).slice(2, 7);
    const slug = `${baseSlug || "property"}-${uniqueSuffix}`;
    const id = slug;

    const effectivePrice =
        input.price > 0
            ? input.price
            : input.purpose === "short_term_rent"
              ? input.nightly_rate || 0
              : input.purpose === "rent"
                ? input.rent_amount || 0
                : input.asking_price || 0;

    const purposes =
        input.purposes && input.purposes.length > 0 ? input.purposes : [input.purpose];

    const record = {
        id,
        slug,
        owner_id: user.id,
        project_id: input.project_id || null,
        unit_number: input.unit_number || input.title.slice(0, 40),
        title: input.title,
        category: catMeta.label,
        property_category: input.property_category,
        type: catMeta.defaultUnitType,
        floor: input.floor || "",
        bedrooms: input.bedrooms ?? null,
        bathrooms: input.bathrooms ?? null,
        size_value: input.size_value ?? null,
        size_unit: input.size_unit,
        size_sq_ft: sizeSqFt,
        price: effectivePrice,
        purpose: input.purpose,
        purposes,
        asking_price: input.asking_price ?? (input.purpose === "sale" ? effectivePrice : null),
        rent_amount: input.rent_amount ?? (input.purpose === "rent" ? effectivePrice : null),
        nightly_rate:
            input.nightly_rate ?? (input.purpose === "short_term_rent" ? effectivePrice : null),
        price_label:
            input.purpose === "short_term_rent"
                ? "Per Night (Airbnb)"
                : input.purpose === "rent"
                  ? "Monthly Rent"
                  : "Asking Price",
        city: input.city,
        area: input.area,
        address: input.address || `${input.area}, ${input.city}`,
        occupancy_status: input.occupancy_status ?? null,
        furnished: input.furnished,
        actual_unit_media: input.images.length > 0,
        inventory_source: isAdmin && input.project_id ? "developer" : "owner",
        images: input.images,
        video: input.video || null,
        amenities: input.amenities,
        category_details: input.category_details,
        description: input.description || null,
        notes: input.notes || null,
        down_payment: input.down_payment ?? null,
        installment_amount: input.installment_amount ?? null,
        installment_count: input.installment_count ?? null,
        availability: "listed",
        status: isAdmin ? input.status : input.status === "draft" ? "draft" : "published",
        featured: isAdmin ? input.featured : false,
        source: "seller-portal",
        source_page: 1,
    };

    const { data, error } = await supabase
        .from("properties")
        .insert(record)
        .select("*")
        .single();

    if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // Send confirmation & admin alert via Resend (non-blocking)
    sendListingCreatedEmail({
        sellerEmail: profile?.email || user.email || "",
        sellerName: profile?.full_name || "Property Owner",
        title: input.title,
        category: catMeta.label,
        city: input.city,
        slug,
    }).catch(() => {});

    return NextResponse.json({ property: data }, { status: 201 });
}
