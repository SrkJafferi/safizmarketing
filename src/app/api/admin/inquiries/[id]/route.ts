import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { requireApiAdmin } from "@/lib/auth";

const inquiryPatchSchema = z.object({
    status: z.enum(["new", "contacted", "closed"]),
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

    const parsed = inquiryPatchSchema.safeParse(raw);
    if (!parsed.success) {
        return NextResponse.json({ error: "Invalid status." }, { status: 400 });
    }

    const supabase = await createClient();
    const { data, error } = await supabase
        .from("property_inquiries")
        .update({ status: parsed.data.status })
        .eq("id", id)
        .select("*")
        .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ inquiry: data });
}

export async function DELETE(
    _request: Request,
    { params }: { params: Promise<{ id: string }> },
) {
    const auth = await requireApiAdmin();
    if ("error" in auth) return auth.error;
    const { id } = await params;

    const supabase = await createClient();
    const { error } = await supabase.from("property_inquiries").delete().eq("id", id);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ deleted: true });
}
