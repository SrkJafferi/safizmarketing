import Link from "next/link";
import { redirect } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import type { ReactNode } from "react";
import { getCurrentProfile, getCurrentUser } from "@/lib/auth";
import { BackendShell } from "@/components/portal/backend-shell";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: ReactNode }) {
    const user = await getCurrentUser();
    if (!user) redirect("/auth?next=/admin");

    const profile = await getCurrentProfile();
    if (!profile || profile.role !== "admin") {
        return (
            <div className="flex min-h-dvh items-center justify-center bg-[#f4f1ea] px-6">
                <div className="max-w-md rounded-2xl border border-[#061827]/10 bg-white p-8 text-center shadow-sm">
                    <ShieldAlert size={44} className="mx-auto text-amber-600" />
                    <h1 className="mt-4 text-2xl font-semibold text-[#061827]">
                        Admin Access Required
                    </h1>
                    <p className="mt-2 text-sm text-[#68727a]">
                        This area is restricted to SAFIZ MARKETING administrators.
                    </p>
                    <Link
                        href="/dashboard"
                        className="mt-6 inline-flex rounded-xl bg-[#061827] px-5 py-2.5 text-sm font-bold text-white"
                    >
                        Go to Seller Dashboard
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <BackendShell portal="admin" profile={profile} title="Admin Portal">
            {children}
        </BackendShell>
    );
}
