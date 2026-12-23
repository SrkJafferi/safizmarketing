import { redirect } from "next/navigation";
import { ShieldCheck, Sparkles, Building2, MessageSquareText } from "lucide-react";
import { AuthForm } from "@/components/auth/auth-form";
import { getCurrentUser } from "@/lib/auth";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
    title: "Login & Create Account",
    description: "Login or create your SAFIZ MARKETING seller or buyer account to list properties, save favourites, and message sellers directly.",
    path: "/auth",
});

export default async function AuthPage({
    searchParams,
}: {
    searchParams: Promise<{ next?: string; mode?: string }>;
}) {
    const user = await getCurrentUser();
    const params = await searchParams;
    if (user) {
        const safeNext = params.next?.startsWith("/") ? params.next : "/dashboard";
        redirect(safeNext);
    }

    return (
        <div className="min-h-screen bg-[#f8f6f1]">
            <section className="bg-[#061827] pb-16 pt-36 text-[#f8f6f1]">
                <div className="mx-auto max-w-6xl px-6">
                    <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr]">
                        <div>
                            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#d8c09a]">
                                Seller & Buyer Portal
                            </p>
                            <h1 className="mt-4 font-serif text-4xl font-normal leading-tight sm:text-5xl">
                                Manage Properties, Messages &{" "}
                                <em className="text-[#d8c09a]">Saved Listings.</em>
                            </h1>
                            <p className="mt-5 max-w-xl text-sm leading-relaxed text-white/75">
                                Use one account to list properties, save favourites, and connect
                                directly with buyers and sellers through built-in messaging.
                            </p>
                            <div className="mt-8 grid gap-4 sm:grid-cols-2">
                                {[
                                    { icon: Building2, title: "Sell Any Category", copy: "Houses, Apartments, Airbnb, Villas, Penthouses & Plots" },
                                    { icon: MessageSquareText, title: "Direct Messaging", copy: "Buyer-seller chat monitored safely by SAFIZ team" },
                                    { icon: Sparkles, title: "3 Flexible Packages", copy: "Free Basic, Pro (Rs 1,000/mo), Business (Rs 1,500/mo)" },
                                    { icon: ShieldCheck, title: "Verified Platform", copy: "Protected by Supabase Auth & Row Level Security" },
                                ].map(({ icon: Icon, title, copy }) => (
                                    <div
                                        key={title}
                                        className="rounded-xl border border-white/12 bg-white/5 p-4"
                                    >
                                        <Icon size={20} className="text-[#c3a77a]" />
                                        <h2 className="mt-2.5 text-sm font-semibold">{title}</h2>
                                        <p className="mt-1 text-xs leading-relaxed text-white/65">
                                            {copy}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="rounded-2xl border border-[#c3a77a]/30 bg-white p-6 text-[#061827] shadow-2xl sm:p-8">
                            <AuthForm
                                initialMode={params.mode === "signup" ? "signup" : "login"}
                                defaultRole="seller"
                                redirectTo={params.next?.startsWith("/") ? params.next : "/dashboard"}
                            />
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}
