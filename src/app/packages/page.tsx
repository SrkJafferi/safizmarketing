import { PackagesGrid } from "@/components/marketplace/packages-grid";
import { createClient, isSupabaseServerConfigured } from "@/lib/supabase/server";
import { PACKAGES, type PackagePlan } from "@/lib/packages";
import { pageMetadata } from "@/lib/seo";
import type { PackageRow } from "@/types/database";

export const dynamic = "force-dynamic";

export const metadata = pageMetadata({
    title: "Seller Packages & Pricing",
    description: "Choose the right SAFIZ MARKETING listing package: Free Basic, Pro (Rs 1,000/month), or Business (Rs 1,500/month) for property owners, agents and developers.",
    path: "/packages",
});

export default async function PackagesPage() {
    let plans: PackagePlan[] = PACKAGES;
    if (isSupabaseServerConfigured()) {
        try {
            const supabase = await createClient();
            const { data } = await supabase
                .from("packages")
                .select("*")
                .order("sort_order", { ascending: true });
            if (data && data.length > 0) {
                plans = (data as PackageRow[]).map((row) => ({
                    id: row.id as PackagePlan["id"],
                    name: row.name,
                    tagline: row.tagline,
                    pricePkr: row.price_pkr,
                    billingCycle: row.billing_cycle === "free" ? "free" : "monthly",
                    maxListings: row.max_listings,
                    featuredListings: row.featured_listings,
                    allowVideo: row.allow_video,
                    allowFloorPlans: row.allow_floor_plans,
                    allowProjects: row.allow_projects,
                    prioritySupport: row.priority_support,
                    isPopular: row.is_popular,
                    features: Array.isArray(row.features) ? row.features : [],
                }));
            }
        } catch {
            // fallback to static PACKAGES
        }
    }

    return (
        <div className="min-h-screen bg-[#f8f6f1]">
            <section className="bg-[#061827] pb-24 pt-36 text-center text-[#f8f6f1]">
                <div className="mx-auto max-w-3xl px-6">
                    <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#d8c09a]">
                        Transparent Pricing
                    </p>
                    <h1 className="mt-4 font-serif text-4xl font-normal sm:text-5xl">
                        Choose Your <em className="text-[#d8c09a]">Listing Package.</em>
                    </h1>
                    <p className="mt-4 text-sm leading-relaxed text-white/75">
                        List your properties for sale or rent — start free with Basic, or upgrade
                        to Pro (Rs 1,000/month) and Business (Rs 1,500/month) for featured exposure
                        and dedicated project management.
                    </p>
                </div>
            </section>

            <section className="mx-auto -mt-14 max-w-6xl px-6 pb-20">
                <PackagesGrid packages={plans} />

                <div className="mt-14 rounded-2xl border border-[#061827]/10 bg-white p-8 text-center">
                    <h2 className="text-xl font-semibold text-[#061827]">
                        Developers like Rahat Associates?
                    </h2>
                    <p className="mx-auto mt-2 max-w-2xl text-sm text-[#68727a]">
                        With the Business package (Rs 1,500/month), you get dedicated Project
                        pages, floor plans, brochure PDFs, amenities, and a complete unit inventory
                        backend dashboard.
                    </p>
                </div>
            </section>
        </div>
    );
}
