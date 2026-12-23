import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/auth";
import { PropertiesTableClient } from "@/components/portal/properties-table-client";
import type { PropertyRow } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function DashboardPropertiesPage() {
    const user = (await getCurrentUser())!;
    const supabase = await createClient();
    const { data } = await supabase
        .from("properties")
        .select("*")
        .eq("owner_id", user.id)
        .order("created_at", { ascending: false });

    return (
        <div className="space-y-4">
            <div>
                <h2 className="text-2xl font-semibold text-[#061827]">My Properties</h2>
                <p className="text-sm text-[#68727a]">
                    Create, update, and manage all your listed properties across categories.
                </p>
            </div>
            <PropertiesTableClient
                initialProperties={(data ?? []) as PropertyRow[]}
                editBasePath="/dashboard/properties"
                newPath="/dashboard/properties/new"
            />
        </div>
    );
}
