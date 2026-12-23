import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile, getCurrentUser } from "@/lib/auth";
import { ProjectEditorPageClient } from "@/components/portal/project-editor-page-client";
import type { ProjectRow } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function DashboardEditProjectPage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const { id } = await params;
    const user = (await getCurrentUser())!;
    const profile = await getCurrentProfile();
    const supabase = await createClient();

    const [{ data: project }, { data: developers }] = await Promise.all([
        supabase.from("projects").select("*").eq("id", id).maybeSingle(),
        supabase.from("developers").select("id, name").order("name"),
    ]);

    if (!project) notFound();
    const proj = project as ProjectRow;
    if (profile?.role !== "admin" && proj.owner_id !== user.id) notFound();

    return (
        <div className="space-y-4">
            <Link
                href="/dashboard/projects"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#68727a] hover:text-[#061827]"
            >
                <ArrowLeft size={14} /> Back to My Projects
            </Link>
            <h2 className="text-2xl font-semibold text-[#061827]">Edit Project: {proj.name}</h2>
            <ProjectEditorPageClient
                userId={user.id}
                initialData={proj}
                developers={(developers ?? []) as { id: string; name: string }[]}
                isAdmin={profile?.role === "admin"}
                backHref="/dashboard/projects"
            />
        </div>
    );
}
