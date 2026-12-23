import { createClient } from "@/lib/supabase/server";
import { AdminUsersClient } from "@/components/portal/admin-users-client";
import type { ProfileRow } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
    const supabase = await createClient();
    const { data } = await supabase
        .from("profiles")
        .select("*")
        .order("created_at", { ascending: false });

    return (
        <div className="space-y-4">
            <div>
                <h2 className="text-2xl font-semibold text-[#061827]">Users Management</h2>
                <p className="text-sm text-[#68727a]">
                    Edit user profiles, roles, verification badges, and assign active packages.
                </p>
            </div>
            <AdminUsersClient initialUsers={(data ?? []) as ProfileRow[]} />
        </div>
    );
}
