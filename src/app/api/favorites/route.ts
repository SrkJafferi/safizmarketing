import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { requireApiUser } from "@/lib/auth";

export async function GET() {
    const auth = await requireApiUser();
    if ("error" in auth) return auth.error;
    const supabase = await createClient();

    const { data, error } = await supabase
        .from("favorites")
        .select("id, property_id, project_id, created_at, properties(*), projects(*)")
        .eq("user_id", auth.user.id)
        .order("created_at", { ascending: false });

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ favorites: data ?? [] });
}

export async function POST(request: Request) {
    const auth = await requireApiUser();
    if ("error" in auth) return auth.error;

    let body: { property_id?: string; project_id?: string };
    try {
        body = await request.json();
    } catch {
        return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
    }

    if (!body.property_id && !body.project_id) {
        return NextResponse.json({ error: "Provide property_id or project_id." }, { status: 400 });
    }

    const supabase = await createClient();

    // Check if already favorited -> toggle off
    let existingQuery = supabase
        .from("favorites")
        .select("id")
        .eq("user_id", auth.user.id);

    if (body.property_id) existingQuery = existingQuery.eq("property_id", body.property_id);
    if (body.project_id) existingQuery = existingQuery.eq("project_id", body.project_id);

    const { data: existing } = await existingQuery.maybeSingle();

    if (existing) {
        await supabase.from("favorites").delete().eq("id", existing.id);
        return NextResponse.json({ saved: false });
    }

    const { data, error } = await supabase
        .from("favorites")
        .insert({
            user_id: auth.user.id,
            property_id: body.property_id || null,
            project_id: body.project_id || null,
        })
        .select("*")
        .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ saved: true, favorite: data }, { status: 201 });
}

export async function DELETE(request: Request) {
    const auth = await requireApiUser();
    if ("error" in auth) return auth.error;
    const { searchParams } = new URL(request.url);
    const propertyId = searchParams.get("property_id");
    const projectId = searchParams.get("project_id");

    const supabase = await createClient();
    let query = supabase.from("favorites").delete().eq("user_id", auth.user.id);
    if (propertyId) query = query.eq("property_id", propertyId);
    else if (projectId) query = query.eq("project_id", projectId);
    else return NextResponse.json({ error: "Missing id." }, { status: 400 });

    const { error } = await query;
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ saved: false });
}
