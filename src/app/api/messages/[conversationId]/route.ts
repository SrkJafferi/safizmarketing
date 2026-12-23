import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { requireApiUser } from "@/lib/auth";
import { getAdminEmail, sendMessageNotification } from "@/lib/email/resend";

const replySchema = z.object({
    body: z.string().trim().min(1, "Message cannot be empty.").max(3000),
});

export async function GET(
    _request: Request,
    { params }: { params: Promise<{ conversationId: string }> },
) {
    const auth = await requireApiUser();
    if ("error" in auth) return auth.error;
    const { conversationId } = await params;

    const supabase = await createClient();
    const { data: conv } = await supabase
        .from("conversations")
        .select("*, buyer:profiles!conversations_buyer_id_fkey(id,full_name,email,phone), seller:profiles!conversations_seller_id_fkey(id,full_name,email,phone,company_name)")
        .eq("id", conversationId)
        .maybeSingle();

    if (!conv) return NextResponse.json({ error: "Conversation not found." }, { status: 404 });

    const { data: messages, error } = await supabase
        .from("messages")
        .select("*, sender:profiles!messages_sender_id_fkey(id,full_name,email,role)")
        .eq("conversation_id", conversationId)
        .order("created_at", { ascending: true });

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ conversation: conv, messages: messages ?? [] });
}

export async function POST(
    request: Request,
    { params }: { params: Promise<{ conversationId: string }> },
) {
    const auth = await requireApiUser();
    if ("error" in auth) return auth.error;
    const { user, profile } = auth;
    const { conversationId } = await params;

    let raw: unknown;
    try {
        raw = await request.json();
    } catch {
        return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
    }

    const parsed = replySchema.safeParse(raw);
    if (!parsed.success) {
        return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid message." }, { status: 400 });
    }

    const supabase = await createClient();
    const { data: conv } = await supabase
        .from("conversations")
        .select("*, buyer:profiles!conversations_buyer_id_fkey(email,full_name), seller:profiles!conversations_seller_id_fkey(email,full_name)")
        .eq("id", conversationId)
        .maybeSingle();

    if (!conv) return NextResponse.json({ error: "Conversation not found." }, { status: 404 });

    const isAdmin = profile?.role === "admin";
    if (!isAdmin && conv.buyer_id !== user.id && conv.seller_id !== user.id) {
        return NextResponse.json({ error: "Forbidden." }, { status: 403 });
    }

    const { data: message, error } = await supabase
        .from("messages")
        .insert({
            conversation_id: conversationId,
            sender_id: user.id,
            body: parsed.data.body,
        })
        .select("*, sender:profiles!messages_sender_id_fkey(id,full_name,email,role)")
        .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    // Notify opposite party + admin copy
    const senderName = profile?.full_name || user.email || "User";
    const buyer = conv.buyer as { email?: string; full_name?: string } | null;
    const seller = conv.seller as { email?: string; full_name?: string } | null;
    const recipient = user.id === conv.buyer_id ? seller : buyer;

    const tasks = [];
    if (recipient?.email) {
        tasks.push(
            sendMessageNotification({
                recipientEmail: recipient.email,
                recipientName: recipient.full_name || "Member",
                senderName,
                subject: conv.subject,
                messageBody: parsed.data.body,
                conversationId,
            }),
        );
    }
    if (!isAdmin) {
        tasks.push(
            sendMessageNotification({
                recipientEmail: getAdminEmail(),
                recipientName: "Admin",
                senderName,
                subject: conv.subject,
                messageBody: parsed.data.body,
                conversationId,
                isAdminCopy: true,
            }),
        );
    }
    Promise.allSettled(tasks).catch(() => {});

    return NextResponse.json({ message }, { status: 201 });
}
