import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/auth";
import { AdminDevelopersClient } from "@/components/portal/admin-developers-client";
import type { DeveloperRow } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminDevelopersPage() {
    const user = (await getCurrentUser())!;
    const supabase = await createClient();
    const [devsRes, usersRes] = await Promise.all([
        supabase.from("developers").select("*").order("created_at", { ascending: true }),
        supabase.from("profiles").select("id, full_name, email").order("full_name"),
    ]);

    return (
        <div className="space-y-4">
            <div>
                <h2 className="text-2xl font-semibold text-[#061827]">Developers Management</h2>
                <p className="text-sm text-[#68727a]">
                    Manage real estate developers, logos, contact info, and assigned seller accounts.
                </p>
            </div>
            <AdminDevelopersClient
                adminUserId={user.id}
                initialDevelopers={(devsRes.data ?? []) as DeveloperRow[]}
                users={(usersRes.data ?? []) as { id: string; full_name: string; email: string }[]}
            />
        </div>
    );
}
