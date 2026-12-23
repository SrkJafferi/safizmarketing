import Link from "next/link";
import {
    ArrowRight,
    Building2,
    Crown,
    FolderKanban,
    Mail,
    MessageSquareText,
    PlusCircle,
    Users,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { pageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";
export const metadata = pageMetadata({
    title: "Admin Overview",
    description: "SAFIZ MARKETING Administration Overview.",
    path: "/admin",
});

export default async function AdminOverviewPage() {
    const supabase = await createClient();
    const [propsRes, projRes, usersRes, pendingSubsRes, convRes, inqRes] = await Promise.all([
        supabase.from("properties").select("id", { count: "exact", head: true }),
        supabase.from("projects").select("id", { count: "exact", head: true }),
        supabase.from("profiles").select("id", { count: "exact", head: true }),
        supabase
            .from("subscriptions")
            .select("id", { count: "exact", head: true })
            .eq("status", "pending_payment"),
        supabase.from("conversations").select("id", { count: "exact", head: true }),
        supabase.from("property_inquiries").select("id", { count: "exact", head: true }),
    ]);

    const cards = [
        { label: "Total Properties", value: propsRes.count ?? 0, href: "/admin/properties", icon: Building2 },
        { label: "Projects", value: projRes.count ?? 0, href: "/admin/projects", icon: FolderKanban },
        { label: "Users", value: usersRes.count ?? 0, href: "/admin/users", icon: Users },
        { label: "Pending Upgrades", value: pendingSubsRes.count ?? 0, href: "/admin/packages", icon: Crown },
        { label: "Conversations", value: convRes.count ?? 0, href: "/admin/messages", icon: MessageSquareText },
        { label: "Enquiries", value: inqRes.count ?? 0, href: "/admin/enquiries", icon: Mail },
    ];

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#061827] p-6 text-[#f8f6f1]">
                <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#d8c09a]">
                        Control Center
                    </p>
                    <h2 className="mt-1 font-serif text-3xl font-normal">
                        Platform Overview
                    </h2>
                    <p className="mt-1 text-xs text-white/70">
                        Manage properties, projects, users, packages, buyer–seller messages, and enquiries.
                    </p>
                </div>
                <div className="flex flex-wrap gap-2.5">
                    <Link
                        href="/admin/projects/new"
                        className="inline-flex items-center gap-2 rounded-xl border border-white/25 px-4 py-2.5 text-xs font-semibold text-white hover:border-[#c3a77a]"
                    >
                        <PlusCircle size={14} /> New Project
                    </Link>
                    <Link
                        href="/admin/properties/new"
                        className="inline-flex items-center gap-2 rounded-xl bg-[#c3a77a] px-4 py-2.5 text-xs font-bold text-[#061827] hover:bg-[#d8c09a]"
                    >
                        <PlusCircle size={14} /> Add Property
                    </Link>
                </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {cards.map(({ label, value, href, icon: Icon }) => (
                    <Link
                        key={label}
                        href={href}
                        className="group flex items-center justify-between rounded-2xl border border-[#061827]/10 bg-white p-6 transition hover:border-[#c3a77a]"
                    >
                        <div>
                            <p className="text-[11px] font-bold uppercase tracking-wider text-[#68727a]">
                                {label}
                            </p>
                            <p className="mt-2 text-3xl font-semibold text-[#061827]">{value}</p>
                            <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#8b7654] group-hover:underline">
                                Manage <ArrowRight size={12} />
                            </span>
                        </div>
                        <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#f8f6f1] text-[#8b7654]">
                            <Icon size={22} />
                        </span>
                    </Link>
                ))}
            </div>
        </div>
    );
}
