import { createClient } from "@/lib/supabase/server";
import { AdminEnquiriesClient } from "@/components/portal/admin-enquiries-client";

export const dynamic = "force-dynamic";

export default async function AdminEnquiriesPage() {
    const supabase = await createClient();
    const { data } = await supabase
        .from("property_inquiries")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(150);

    return (
        <div className="space-y-4">
            <div>
                <h2 className="text-2xl font-semibold text-[#061827]">Enquiries & Leads</h2>
                <p className="text-sm text-[#68727a]">
                    Track contact submissions, listing enquiries, and newsletter signups.
                </p>
            </div>
            <AdminEnquiriesClient initialInquiries={(data ?? []) as never[]} />
        </div>
    );
}
