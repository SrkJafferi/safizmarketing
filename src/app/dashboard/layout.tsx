import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { getCurrentProfile, getCurrentUser } from "@/lib/auth";
import { BackendShell } from "@/components/portal/backend-shell";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({ children }: { children: ReactNode }) {
    const user = await getCurrentUser();
    if (!user) redirect("/auth?next=/dashboard");

    const profile = await getCurrentProfile();
    if (!profile) redirect("/auth?next=/dashboard");

    return (
        <BackendShell portal="seller" profile={profile} title="Seller Dashboard">
            {children}
        </BackendShell>
    );
}
