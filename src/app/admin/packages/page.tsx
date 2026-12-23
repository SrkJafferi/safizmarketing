import { createClient } from "@/lib/supabase/server";
import { AdminPackagesClient } from "@/components/portal/admin-packages-client";
import type { PackageRow } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminPackagesPage() {
    const supabase = await createClient();
    const [pkgsRes, subsRes] = await Promise.all([
        supabase.from("packages").select("*").order("sort_order", { ascending: true }),
        supabase
            .from("subscriptions")
            .select("*, profiles!subscriptions_user_id_fkey(full_name, email, company_name)")
            .order("created_at", { ascending: false }),
    ]);

    return (
        <div className="space-y-4">
            <div>
                <h2 className="text-2xl font-semibold text-[#061827]">Packages & Subscriptions</h2>
                <p className="text-sm text-[#68727a]">
                    Edit Free Basic, Pro, and Business packages and approve or reject seller upgrade requests.
                </p>
            </div>
            <AdminPackagesClient
                initialPackages={(pkgsRes.data ?? []) as PackageRow[]}
                initialSubscriptions={(subsRes.data ?? []) as never[]}
            />
        </div>
    );
}
