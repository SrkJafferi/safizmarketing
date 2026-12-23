import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { requireApiUser } from "@/lib/auth";
import { getAdminEmail, sendMessageNotification } from "@/lib/email/resend";

const startMessageSchema = z.object({
    property_id: z.string().nullable().optional(),
    project_id: z.string().nullable().optional(),
    subject: z.string().trim().min(2).max(200).default("Property Enquiry"),
    body: z.string().trim().min(2, "Please write a message.").max(3000),
});

export async function GET(request: Request) {
    const auth = await requireApiUser();
    if ("error" in auth) return auth.error;
    const { user, profile } = auth;
    const { searchParams } = new URL(request.url);
    const scope = searchParams.get("scope") || "mine";

    const supabase = await createClient();
    let query = supabase
        .from("conversations")
        .select(
            "*, buyer:profiles!conversations_buyer_id_fkey(id,full_name,email,phone,role), seller:profiles!conversations_seller_id_fkey(id,full_name,email,phone,role,company_name), properties(id,slug,title,unit_number), projects(id,slug,name)",
        )
        .order("last_message_at", { ascending: false });

    if (scope === "admin" && profile?.role === "admin") {
        // Admin sees all buyer-seller communication across the platform
    } else if (scope === "buyer") {
        query = query.eq("buyer_id", user.id);
    } else if (scope === "seller") {
        query = query.eq("seller_id", user.id);
    } else {
        query = query.or(`buyer_id.eq.${user.id},seller_id.eq.${user.id}`);
    }

    const { data, error } = await query;
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ conversations: data ?? [] });
}

export async function POST(request: Request) {
    const auth = await requireApiUser();
    if ("error" in auth) return auth.error;
    const { user, profile } = auth;

    let raw: unknown;
    try {
        raw = await request.json();
    } catch {
        return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
    }

    const parsed = startMessageSchema.safeParse(raw);
    if (!parsed.success) {
        return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid message." }, { status: 400 });
    }

    const input = parsed.data;
    const supabase = await createClient();

    // Find seller (property owner, project owner, or fallback admin)
    let sellerId: string | null = null;
    let sellerEmail: string | null = null;
    let sellerName = "SAFIZ MARKETING Team";

    if (input.property_id) {
        const { data: prop } = await supabase
            .from("properties")
            .select("owner_id, title, unit_number")
            .or(`id.eq.${input.property_id},slug.eq.${input.property_id}`)
            .maybeSingle();
        if (prop?.owner_id) sellerId = prop.owner_id;
    }

    if (!sellerId && input.project_id) {
        const { data: proj } = await supabase
            .from("projects")
            .select("owner_id, name")
            .or(`id.eq.${input.project_id},slug.eq.${input.project_id}`)
            .maybeSingle();
        if (proj?.owner_id) sellerId = proj.owner_id;
    }

    if (sellerId) {
        const { data: sellerProf } = await supabase
            .from("profiles")
            .select("email, full_name")
            .eq("id", sellerId)
            .maybeSingle();
        if (sellerProf) {
            sellerEmail = sellerProf.email;
            sellerName = sellerProf.full_name;
        }
    }

    // Reuse existing open conversation between same buyer & property/project if exists
    let convQuery = supabase
        .from("conversations")
        .select("*")
        .eq("buyer_id", user.id)
        .eq("status", "open");
    if (input.property_id) convQuery = convQuery.eq("property_id", input.property_id);
    else if (input.project_id) convQuery = convQuery.eq("project_id", input.project_id);
    else convQuery = convQuery.is("property_id", null).is("project_id", null);

    let { data: conversation } = await convQuery.maybeSingle();

    if (!conversation) {
        const { data: created, error: convError } = await supabase
            .from("conversations")
            .insert({
                property_id: input.property_id || null,
                project_id: input.project_id || null,
                buyer_id: user.id,
                seller_id: sellerId,
                subject: input.subject,
                status: "open",
            })
            .select("*")
            .single();

        if (convError) return NextResponse.json({ error: convError.message }, { status: 500 });
        conversation = created;
    }

    const { data: message, error: msgError } = await supabase
        .from("messages")
        .insert({
            conversation_id: conversation.id,
            sender_id: user.id,
            body: input.body,
        })
        .select("*")
        .single();

    if (msgError) return NextResponse.json({ error: msgError.message }, { status: 500 });

    // Notify seller + admin copy via Resend (non-blocking)
    const senderName = profile?.full_name || user.email || "Buyer";
    const notifications = [
        sendMessageNotification({
            recipientEmail: getAdminEmail(),
            recipientName: "Admin",
            senderName,
            subject: input.subject,
            messageBody: input.body,
            conversationId: conversation.id,
            isAdminCopy: true,
        }),
    ];
    if (sellerEmail && sellerEmail !== getAdminEmail()) {
        notifications.push(
            sendMessageNotification({
                recipientEmail: sellerEmail,
                recipientName: sellerName,
                senderName,
                subject: input.subject,
                messageBody: input.body,
                conversationId: conversation.id,
            }),
        );
    }
    Promise.allSettled(notifications).catch(() => {});

    return NextResponse.json({ conversation, message }, { status: 201 });
}
