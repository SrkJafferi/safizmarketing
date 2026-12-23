import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/auth";
import { PropertyEditorPageClient } from "@/components/portal/property-editor-page-client";

export const dynamic = "force-dynamic";

export default async function AdminNewPropertyPage() {
    const user = await getCurrentUser();
    const supabase = await createClient();
    const { data: projects } = await supabase.from("projects").select("id, name").order("name");

    return (
        <div className="space-y-4">
            <Link
                href="/admin/properties"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#68727a] hover:text-[#061827]"
            >
                <ArrowLeft size={14} /> Back to Properties
            </Link>
            <h2 className="text-2xl font-semibold text-[#061827]">Add New Property</h2>
            <PropertyEditorPageClient
                userId={user!.id}
                projects={(projects ?? []) as { id: string; name: string }[]}
                backHref="/admin/properties"
            />
        </div>
    );
}
