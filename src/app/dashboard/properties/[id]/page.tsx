import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile, getCurrentUser } from "@/lib/auth";
import { PropertyEditorPageClient } from "@/components/portal/property-editor-page-client";
import type { PropertyRow } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function DashboardEditPropertyPage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const { id } = await params;
    const user = (await getCurrentUser())!;
    const profile = await getCurrentProfile();
    const supabase = await createClient();

    const [{ data: prop }, { data: projects }] = await Promise.all([
        supabase.from("properties").select("*").eq("id", id).maybeSingle(),
        supabase.from("projects").select("id, name").eq("status", "published").order("name"),
    ]);

    if (!prop) notFound();
    const p = prop as PropertyRow;
    if (profile?.role !== "admin" && p.owner_id !== user.id) notFound();

    return (
        <div className="space-y-4">
            <Link
                href="/dashboard/properties"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#68727a] hover:text-[#061827]"
            >
                <ArrowLeft size={14} /> Back to My Properties
            </Link>
            <h2 className="text-2xl font-semibold text-[#061827]">
                Edit Property: {p.title || p.unit_number}
            </h2>
            <PropertyEditorPageClient
                userId={user.id}
                initialData={p}
                projects={(projects ?? []) as { id: string; name: string }[]}
                backHref="/dashboard/properties"
            />
        </div>
    );
}
