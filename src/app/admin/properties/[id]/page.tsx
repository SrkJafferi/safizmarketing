import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/auth";
import { PropertyEditorPageClient } from "@/components/portal/property-editor-page-client";
import type { PropertyRow } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminEditPropertyPage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const { id } = await params;
    const user = await getCurrentUser();
    const supabase = await createClient();

    const [{ data: prop }, { data: projects }] = await Promise.all([
        supabase.from("properties").select("*").eq("id", id).maybeSingle(),
        supabase.from("projects").select("id, name").order("name"),
    ]);

    if (!prop) notFound();

    return (
        <div className="space-y-4">
            <Link
                href="/admin/properties"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#68727a] hover:text-[#061827]"
            >
                <ArrowLeft size={14} /> Back to Properties
            </Link>
            <h2 className="text-2xl font-semibold text-[#061827]">
                Edit Property: {(prop as PropertyRow).title || (prop as PropertyRow).unit_number}
            </h2>
            <PropertyEditorPageClient
                userId={user!.id}
                initialData={prop as PropertyRow}
                projects={(projects ?? []) as { id: string; name: string }[]}
                backHref="/admin/properties"
            />
        </div>
    );
}
