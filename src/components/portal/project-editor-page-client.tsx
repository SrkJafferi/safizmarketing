"use client";

import { useRouter } from "next/navigation";
import { ProjectEditorForm } from "@/components/marketplace/project-editor-form";
import type { ProjectRow } from "@/types/database";

export function ProjectEditorPageClient({
    userId,
    initialData,
    developers,
    isAdmin,
    backHref,
}: {
    userId: string;
    initialData?: Partial<ProjectRow> | null;
    developers: { id: string; name: string }[];
    isAdmin: boolean;
    backHref: string;
}) {
    const router = useRouter();
    return (
        <ProjectEditorForm
            userId={userId}
            initialData={initialData}
            developers={developers}
            isAdmin={isAdmin}
            onCancel={() => router.push(backHref)}
            onSaved={() => {
                router.push(backHref);
                router.refresh();
            }}
        />
    );
}
