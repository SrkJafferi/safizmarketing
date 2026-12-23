import Link from "next/link";
import { getCurrentUser, getUserActiveSubscription } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function DashboardBillingPage() {
    const user = (await getCurrentUser())!;
    const { subscription, pendingSubscription, packageInfo } = await getUserActiveSubscription(user.id);

    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-2xl font-semibold text-[#061827]">Package & Billing</h2>
                <p className="text-sm text-[#68727a]">
                    View your current subscription plan and manage upgrades.
                </p>
            </div>

            <div className="grid gap-5 lg:grid-cols-2">
                <div className="rounded-2xl border border-[#c3a77a]/40 bg-[#061827] p-6 text-[#f8f6f1]">
                    <p className="text-[11px] font-bold uppercase tracking-widest text-[#d8c09a]">
                        Current Active Plan
                    </p>
                    <h3 className="mt-2 text-3xl font-semibold">{packageInfo.name}</h3>
                    <p className="mt-1 text-sm text-white/75">
                        Rs {packageInfo.price_pkr.toLocaleString("en-PK")}{" "}
                        {packageInfo.price_pkr > 0 ? `/ ${packageInfo.billing_cycle}` : "(Free Forever)"}
                    </p>
                    {subscription?.expires_at && (
                        <p className="mt-2 text-xs text-[#d8c09a]">
                            Valid until: {new Date(subscription.expires_at).toLocaleDateString("en-PK")}
                        </p>
                    )}
                    <ul className="mt-4 space-y-1.5 text-xs text-white/80">
                        <li>• Up to {packageInfo.max_listings} active property listings</li>
                        <li>• Up to {packageInfo.featured_listings} featured listings</li>
                        <li>• Video Tours: {packageInfo.allow_video ? "Included" : "Not included"}</li>
                        <li>• Dedicated Project Pages: {packageInfo.allow_projects ? "Included" : "Not included"}</li>
                    </ul>
                    <Link
                        href="/packages"
                        className="mt-6 inline-flex rounded-xl bg-[#c3a77a] px-5 py-2.5 text-xs font-bold text-[#061827]"
                    >
                        Compare & Upgrade Plans
                    </Link>
                </div>

                <div className="rounded-2xl border border-[#061827]/10 bg-white p-6">
                    <h3 className="text-lg font-semibold text-[#061827]">Upgrade Requests</h3>
                    {pendingSubscription ? (
                        <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                            <strong>Pending Verification:</strong>{" "}
                            {pendingSubscription.package_id.toUpperCase()} — Rs{" "}
                            {pendingSubscription.price_pkr.toLocaleString("en-PK")}/month (Ref:{" "}
                            {pendingSubscription.payment_reference || "Pending"})
                        </div>
                    ) : (
                        <p className="mt-3 text-sm text-[#68727a]">
                            No pending payment requests. Upgrade anytime to Pro (Rs 1,000/mo) or Business (Rs 1,500/mo).
                        </p>
                    )}
                </div>
            </div>
        </div>
    );
}
