import { createClient } from "@/lib/supabase/server";
import { PropertiesTableClient } from "@/components/portal/properties-table-client";
import type { PropertyRow } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminPropertiesPage() {
    const supabase = await createClient();
    const { data } = await supabase
        .from("properties")
        .select("*")
        .order("featured", { ascending: false })
        .order("created_at", { ascending: false });

    return (
        <div className="space-y-4">
            <div>
                <h2 className="text-2xl font-semibold text-[#061827]">Properties Management</h2>
                <p className="text-sm text-[#68727a]">
                    Add, edit, feature, or remove any property or project unit across the marketplace.
                </p>
            </div>
            <PropertiesTableClient
                initialProperties={(data ?? []) as PropertyRow[]}
                editBasePath="/admin/properties"
                newPath="/admin/properties/new"
                showFeaturedToggle
                showModeration
            />
        </div>
    );
}
