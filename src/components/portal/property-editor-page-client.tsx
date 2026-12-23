"use client";

import { useRouter } from "next/navigation";
import { SellPropertyForm } from "@/components/marketplace/sell-property-form";
import type { PropertyRow } from "@/types/database";

export function PropertyEditorPageClient({
    userId,
    initialData,
    projects,
    backHref,
}: {
    userId: string;
    initialData?: Partial<PropertyRow> | null;
    projects: { id: string; name: string }[];
    backHref: string;
}) {
    const router = useRouter();
    return (
        <div className="rounded-2xl border border-[#061827]/10 bg-white p-6">
            <SellPropertyForm
                userId={userId}
                initialData={initialData}
                projects={projects}
                onCancel={() => router.push(backHref)}
                onSaved={() => {
                    router.push(backHref);
                    router.refresh();
                }}
            />
        </div>
    );
}
