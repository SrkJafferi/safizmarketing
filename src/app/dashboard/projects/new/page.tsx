import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile, getCurrentUser } from "@/lib/auth";
import { ProjectEditorPageClient } from "@/components/portal/project-editor-page-client";

export const dynamic = "force-dynamic";

export default async function DashboardNewProjectPage() {
    const user = (await getCurrentUser())!;
    const profile = await getCurrentProfile();
    const supabase = await createClient();
    const { data: developers } = await supabase.from("developers").select("id, name").order("name");

    return (
        <div className="space-y-4">
            <Link
                href="/dashboard/projects"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#68727a] hover:text-[#061827]"
            >
                <ArrowLeft size={14} /> Back to My Projects
            </Link>
            <h2 className="text-2xl font-semibold text-[#061827]">Create New Project</h2>
            <ProjectEditorPageClient
                userId={user.id}
                developers={(developers ?? []) as { id: string; name: string }[]}
                isAdmin={profile?.role === "admin"}
                backHref="/dashboard/projects"
            />
        </div>
    );
}
