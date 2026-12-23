import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { requireApiUser } from "@/lib/auth";
import { convertToSqFt, getCategoryMeta, type SizeUnit } from "@/lib/categories";
import { sendListingStatusEmail } from "@/lib/email/resend";

export async function GET(
    _request: Request,
    { params }: { params: Promise<{ id: string }> },
) {
    const { id } = await params;
    const supabase = await createClient();
    const { data, error } = await supabase
        .from("properties")
        .select("*")
        .or(`id.eq.${id},slug.eq.${id}`)
        .maybeSingle();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    if (!data) return NextResponse.json({ error: "Property not found." }, { status: 404 });
    return NextResponse.json({ property: data });
}

export async function PATCH(
    request: Request,
    { params }: { params: Promise<{ id: string }> },
) {
    const auth = await requireApiUser();
    if ("error" in auth) return auth.error;
    const { user, profile } = auth;
    const { id } = await params;

    const supabase = await createClient();
    const { data: existing } = await supabase
        .from("properties")
        .select("*")
        .eq("id", id)
        .maybeSingle();

    if (!existing) {
        return NextResponse.json({ error: "Property not found." }, { status: 404 });
    }

    const isAdmin = profile?.role === "admin";
    if (!isAdmin && existing.owner_id !== user.id) {
        return NextResponse.json({ error: "You do not have permission to edit this property." }, { status: 403 });
    }

    let body: Record<string, unknown>;
    try {
        body = await request.json();
    } catch {
        return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
    }

    const allowedFields = [
        "title",
        "unit_number",
        "property_category",
        "purpose",
        "purposes",
        "project_id",
        "city",
        "area",
        "address",
        "floor",
        "bedrooms",
        "bathrooms",
        "size_value",
        "size_unit",
        "size_sq_ft",
        "price",
        "asking_price",
        "rent_amount",
        "nightly_rate",
        "price_label",
        "occupancy_status",
        "furnished",
        "images",
        "video",
        "amenities",
        "category_details",
        "description",
        "notes",
        "down_payment",
        "installment_amount",
        "installment_count",
        "availability",
        "status",
    ];
    if (isAdmin) allowedFields.push("featured", "inventory_source", "owner_id");

    const patch: Record<string, unknown> = {};
    for (const key of allowedFields) {
        if (key in body) patch[key] = body[key];
    }

    if (typeof patch.property_category === "string") {
        const cat = getCategoryMeta(patch.property_category);
        patch.category = cat.label;
        patch.type = cat.defaultUnitType;
    }

    if (patch.size_value !== undefined) {
        const unit = ((patch.size_unit as string) || existing.size_unit || "sqft") as SizeUnit;
        const val = Number(patch.size_value);
        patch.size_sq_ft = Number.isFinite(val) && val > 0 ? convertToSqFt(val, unit) : null;
    }

    if (Array.isArray(patch.images)) {
        patch.actual_unit_media = patch.images.length > 0;
    }

    const { data, error } = await supabase
        .from("properties")
        .update(patch)
        .eq("id", id)
        .select("*")
        .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    // Notify seller via Resend when Admin approves or rejects a property
    if (
        isAdmin &&
        existing.owner_id &&
        typeof patch.status === "string" &&
        patch.status !== existing.status &&
        (patch.status === "published" || patch.status === "rejected")
    ) {
        const { data: owner } = await supabase
            .from("profiles")
            .select("email, full_name")
            .eq("id", existing.owner_id)
            .maybeSingle();
        if (owner?.email) {
            sendListingStatusEmail({
                sellerEmail: owner.email,
                sellerName: owner.full_name || "Property Owner",
                title: data.title || data.unit_number || "Property Listing",
                slug: data.slug,
                status: patch.status,
                reason: typeof body.rejection_reason === "string" ? body.rejection_reason : undefined,
            }).catch(() => {});
        }
    }

    return NextResponse.json({ property: data });
}

export async function DELETE(
    _request: Request,
    { params }: { params: Promise<{ id: string }> },
) {
    const auth = await requireApiUser();
    if ("error" in auth) return auth.error;
    const { user, profile } = auth;
    const { id } = await params;

    const supabase = await createClient();
    const { data: existing } = await supabase
        .from("properties")
        .select("id, owner_id")
        .eq("id", id)
        .maybeSingle();

    if (!existing) return NextResponse.json({ error: "Property not found." }, { status: 404 });

    if (profile?.role !== "admin" && existing.owner_id !== user.id) {
        return NextResponse.json({ error: "Forbidden." }, { status: 403 });
    }

    const { error } = await supabase.from("properties").delete().eq("id", id);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ deleted: true });
}
