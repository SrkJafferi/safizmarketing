import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { getCurrentProfile, getCurrentUser } from "@/lib/auth";
import { BackendShell } from "@/components/portal/backend-shell";

export const dynamic = "force-dynamic";

export default async function BuyerLayout({ children }: { children: ReactNode }) {
    const user = await getCurrentUser();
    if (!user) redirect("/auth?next=/buyer");

    const profile = await getCurrentProfile();
    if (!profile) redirect("/auth?next=/buyer");

    return (
        <BackendShell portal="buyer" profile={profile} title="Buyer Portal">
            {children}
        </BackendShell>
    );
}
