import { NextResponse } from "next/server";
import { createAdminClient, isSupabaseAdminConfigured } from "@/lib/supabase/admin";

export async function POST(
    _request: Request,
    { params }: { params: Promise<{ id: string }> },
) {
    if (!isSupabaseAdminConfigured()) {
        return NextResponse.json({ ok: false }, { status: 200 });
    }
    const { id } = await params;
    if (!id) return NextResponse.json({ ok: false }, { status: 400 });

    try {
        const sb = createAdminClient();
        const { data: row } = await sb
            .from("properties")
            .select("id, views_count")
            .or(`id.eq.${id},slug.eq.${id}`)
            .maybeSingle();

        if (!row) return NextResponse.json({ ok: false }, { status: 404 });

        const nextCount = Number(row.views_count || 0) + 1;
        await sb
            .from("properties")
            .update({ views_count: nextCount })
            .eq("id", row.id);

        return NextResponse.json({ ok: true, views_count: nextCount });
    } catch {
        return NextResponse.json({ ok: false }, { status: 500 });
    }
}
