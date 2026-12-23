import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/auth";
import { ProjectEditorPageClient } from "@/components/portal/project-editor-page-client";
import type { ProjectRow } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminEditProjectPage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const { id } = await params;
    const user = await getCurrentUser();
    const supabase = await createClient();

    const [{ data: project }, { data: developers }] = await Promise.all([
        supabase.from("projects").select("*").eq("id", id).maybeSingle(),
        supabase.from("developers").select("id, name").order("name"),
    ]);

    if (!project) notFound();
    const proj = project as ProjectRow;

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <Link
                        href="/admin/projects"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#68727a] hover:text-[#061827]"
                    >
                        <ArrowLeft size={14} /> Back to Projects
                    </Link>
                    <h2 className="mt-1 text-2xl font-semibold text-[#061827]">
                        Edit Project: {proj.name}
                    </h2>
                </div>
                <Link
                    href={`/projects/${proj.slug}`}
                    target="_blank"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#061827]/20 bg-white px-4 py-2 text-xs font-semibold text-[#061827] hover:bg-[#f8f6f1]"
                >
                    <ExternalLink size={14} /> View Live Page
                </Link>
            </div>

            <ProjectEditorPageClient
                userId={user!.id}
                initialData={proj}
                developers={(developers ?? []) as { id: string; name: string }[]}
                isAdmin
                backHref="/admin/projects"
            />
        </div>
    );
}
