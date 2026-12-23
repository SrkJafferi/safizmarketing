import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { requireApiAdmin } from "@/lib/auth";

export async function GET() {
    const auth = await requireApiAdmin();
    if ("error" in auth) return auth.error;

    const supabase = await createClient();
    const [
        propertiesRes,
        projectsRes,
        developersRes,
        profilesRes,
        subscriptionsRes,
        conversationsRes,
        inquiriesRes,
    ] = await Promise.all([
        supabase.from("properties").select("*").order("created_at", { ascending: false }),
        supabase.from("projects").select("*").order("created_at", { ascending: false }),
        supabase.from("developers").select("*").order("created_at", { ascending: true }),
        supabase.from("profiles").select("*").order("created_at", { ascending: false }),
        supabase
            .from("subscriptions")
            .select("*, profiles!subscriptions_user_id_fkey(id,full_name,email,phone,company_name), packages(*)")
            .order("created_at", { ascending: false }),
        supabase
            .from("conversations")
            .select(
                "*, buyer:profiles!conversations_buyer_id_fkey(id,full_name,email,phone), seller:profiles!conversations_seller_id_fkey(id,full_name,email,phone,company_name), properties(id,slug,title,unit_number), projects(id,slug,name)",
            )
            .order("last_message_at", { ascending: false }),
        supabase.from("property_inquiries").select("*").order("created_at", { ascending: false }).limit(100),
    ]);

    return NextResponse.json({
        properties: propertiesRes.data ?? [],
        projects: projectsRes.data ?? [],
        developers: developersRes.data ?? [],
        users: profilesRes.data ?? [],
        subscriptions: subscriptionsRes.data ?? [],
        conversations: conversationsRes.data ?? [],
        inquiries: inquiriesRes.data ?? [],
    });
}
