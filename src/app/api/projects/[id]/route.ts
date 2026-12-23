import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { requireApiUser } from "@/lib/auth";

export async function GET(
    _request: Request,
    { params }: { params: Promise<{ id: string }> },
) {
    const { id } = await params;
    const supabase = await createClient();
    const { data, error } = await supabase
        .from("projects")
        .select("*")
        .or(`id.eq.${id},slug.eq.${id}`)
        .maybeSingle();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    if (!data) return NextResponse.json({ error: "Project not found." }, { status: 404 });
    return NextResponse.json({ project: data });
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
        .from("projects")
        .select("id, owner_id")
        .eq("id", id)
        .maybeSingle();

    if (!existing) return NextResponse.json({ error: "Project not found." }, { status: 404 });

    const isAdmin = profile?.role === "admin";
    if (!isAdmin && existing.owner_id !== user.id) {
        return NextResponse.json({ error: "Forbidden." }, { status: 403 });
    }

    let body: Record<string, unknown>;
    try {
        body = await request.json();
    } catch {
        return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
    }

    const allowed = [
        "name",
        "city",
        "area",
        "address",
        "project_type",
        "categories",
        "overview",
        "description",
        "cover",
        "gallery",
        "floor_plans",
        "location_map",
        "amenities",
        "payment_plan",
        "brochure",
        "status",
    ];
    if (isAdmin) allowed.push("featured", "developer_id", "owner_id");

    const patch: Record<string, unknown> = {};
    for (const k of allowed) {
        if (k in body) patch[k] = body[k];
    }

    const { data, error } = await supabase
        .from("projects")
        .update(patch)
        .eq("id", id)
        .select("*")
        .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ project: data });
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
        .from("projects")
        .select("id, owner_id")
        .eq("id", id)
        .maybeSingle();

    if (!existing) return NextResponse.json({ error: "Project not found." }, { status: 404 });
    if (profile?.role !== "admin" && existing.owner_id !== user.id) {
        return NextResponse.json({ error: "Forbidden." }, { status: 403 });
    }

    const { error } = await supabase.from("projects").delete().eq("id", id);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ deleted: true });
}
