import Link from "next/link";
import {
    Building2,
    Crown,
    Eye,
    FolderKanban,
    Heart,
    MessageSquareText,
    PlusCircle,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser, getUserActiveSubscription } from "@/lib/auth";
import { pageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";
export const metadata = pageMetadata({
    title: "Seller Dashboard",
    description: "Manage your properties, projects, buyer messages, analytics, and SAFIZ MARKETING package.",
    path: "/dashboard",
});

export default async function DashboardOverviewPage() {
    const user = (await getCurrentUser())!;
    const supabase = await createClient();

    const [myPropsRes, projRes, msgRes, subInfo] = await Promise.all([
        supabase
            .from("properties")
            .select("id, status, views_count")
            .eq("owner_id", user.id),
        supabase
            .from("projects")
            .select("id", { count: "exact", head: true })
            .eq("owner_id", user.id),
        supabase
            .from("conversations")
            .select("id", { count: "exact", head: true })
            .eq("seller_id", user.id),
        getUserActiveSubscription(user.id),
    ]);

    const myProps = (myPropsRes.data ?? []) as { id: string; status: string; views_count: number | null }[];
    const activeProps = myProps.filter((p) => p.status !== "archived");
    const quotaUsed = activeProps.length;
    const totalViews = myProps.reduce((sum, p) => sum + Number(p.views_count || 0), 0);

    let totalFavorites = 0;
    if (myProps.length > 0) {
        const { count } = await supabase
            .from("favorites")
            .select("id", { count: "exact", head: true })
            .in("property_id", myProps.map((p) => p.id));
        totalFavorites = count ?? 0;
    }

    const maxListings = subInfo.packageInfo.max_listings;
    const quotaPct = Math.min(100, Math.round((quotaUsed / Math.max(1, maxListings)) * 100));

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#061827] p-6 text-[#f8f6f1]">
                <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#d8c09a]">
                        Seller & Developer Workspace
                    </p>
                    <h2 className="mt-1 font-serif text-3xl font-normal">
                        Performance Overview
                    </h2>
                    <p className="mt-1 text-xs text-white/70">
                        Active Plan: <strong className="text-[#d8c09a]">{subInfo.packageInfo.name}</strong>
                    </p>
                </div>
                <Link
                    href="/dashboard/properties/new"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#c3a77a] px-5 py-2.5 text-xs font-bold text-[#061827] hover:bg-[#d8c09a]"
                >
                    <PlusCircle size={15} /> Add Property
                </Link>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {[
                    { label: "Active Listings", value: `${quotaUsed} / ${maxListings}`, href: "/dashboard/properties", icon: Building2 },
                    { label: "Total Listing Views", value: totalViews.toLocaleString("en-PK"), href: "/dashboard/properties", icon: Eye },
                    { label: "Favourites Saved", value: totalFavorites.toLocaleString("en-PK"), href: "/dashboard/properties", icon: Heart },
                    { label: "Buyer Conversations", value: msgRes.count ?? 0, href: "/dashboard/messages", icon: MessageSquareText },
                    { label: "My Projects", value: projRes.count ?? 0, href: "/dashboard/projects", icon: FolderKanban },
                    { label: "Active Plan", value: subInfo.packageInfo.name, href: "/dashboard/billing", icon: Crown },
                ].map(({ label, value, href, icon: Icon }) => (
                    <Link
                        key={label}
                        href={href}
                        className="flex items-center justify-between rounded-2xl border border-[#061827]/10 bg-white p-5 transition hover:border-[#c3a77a]"
                    >
                        <div>
                            <p className="text-[11px] font-bold uppercase tracking-wider text-[#68727a]">
                                {label}
                            </p>
                            <p className="mt-2 text-2xl font-semibold text-[#061827]">{value}</p>
                        </div>
                        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#f8f6f1] text-[#8b7654]">
                            <Icon size={20} />
                        </span>
                    </Link>
                ))}
            </div>

            <div className="rounded-2xl border border-[#c3a77a]/35 bg-white p-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h3 className="text-lg font-semibold text-[#061827]">
                            Listing Quota ({subInfo.packageInfo.name})
                        </h3>
                        <p className="text-sm text-[#68727a]">
                            You have used {quotaUsed} of {maxListings} listings on your plan.
                        </p>
                    </div>
                    <Link
                        href="/packages"
                        className="rounded-xl bg-[#061827] px-4 py-2.5 text-xs font-bold text-white"
                    >
                        Upgrade Plan →
                    </Link>
                </div>
                <div className="mt-4 h-3 overflow-hidden rounded-full bg-[#ebe7df]">
                    <div
                        className="h-full rounded-full bg-[#c3a77a] transition-all"
                        style={{ width: `${quotaPct}%` }}
                    />
                </div>
            </div>
        </div>
    );
}
