import { getCurrentProfile } from "@/lib/auth";
import { ProfileEditorClient } from "@/components/portal/profile-editor-client";

export const dynamic = "force-dynamic";

export default async function DashboardProfilePage() {
    const profile = (await getCurrentProfile())!;
    return (
        <div className="space-y-4">
            <div>
                <h2 className="text-2xl font-semibold text-[#061827]">My Profile</h2>
                <p className="text-sm text-[#68727a]">
                    Keep your contact information and company details up to date.
                </p>
            </div>
            <ProfileEditorClient initialProfile={profile} />
        </div>
    );
}
