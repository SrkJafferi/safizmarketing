import Link from "next/link";
import { Edit3, ExternalLink, MapPin, PlusCircle } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile, getCurrentUser, getUserActiveSubscription } from "@/lib/auth";
import type { ProjectRow } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function DashboardProjectsPage() {
    const user = (await getCurrentUser())!;
    const profile = await getCurrentProfile();
    const subInfo = await getUserActiveSubscription(user.id);
    const supabase = await createClient();

    const { data } = await supabase
        .from("projects")
        .select("*")
        .eq("owner_id", user.id)
        .order("created_at", { ascending: false });

    const projects = (data ?? []) as ProjectRow[];
    const canCreate = subInfo.packageInfo.allow_projects || profile?.role === "admin";

    return (
        <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h2 className="text-2xl font-semibold text-[#061827]">My Projects</h2>
                    <p className="text-sm text-[#68727a]">
                        Update complete project details, floor plans, galleries, categories, amenities, and brochure PDFs.
                    </p>
                </div>
                {canCreate ? (
                    <Link
                        href="/dashboard/projects/new"
                        className="inline-flex items-center gap-2 rounded-xl bg-[#c3a77a] px-4 py-2.5 text-xs font-bold text-[#061827]"
                    >
                        <PlusCircle size={15} /> Create Project
                    </Link>
                ) : (
                    <Link
                        href="/packages"
                        className="rounded-xl bg-[#061827] px-4 py-2.5 text-xs font-bold text-white"
                    >
                        Unlock with Business Plan (Rs 1,500/mo)
                    </Link>
                )}
            </div>

            {projects.length === 0 ? (
                <div className="rounded-2xl border border-[#061827]/10 bg-white px-6 py-16 text-center text-sm text-[#68727a]">
                    No projects assigned to your account yet.
                </div>
            ) : (
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {projects.map((proj) => (
                        <article
                            key={proj.id}
                            className="flex flex-col overflow-hidden rounded-2xl border border-[#061827]/10 bg-white"
                        >
                            <div className="h-44 bg-[#f4f1ea]">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                    src={proj.cover?.src || "/images/hero-residence.jpg"}
                                    alt={proj.name}
                                    className="h-full w-full object-cover"
                                />
                            </div>
                            <div className="flex flex-1 flex-col p-5">
                                <h3 className="text-lg font-semibold text-[#061827]">{proj.name}</h3>
                                <p className="mt-1 flex items-center gap-1 text-xs text-[#68727a]">
                                    <MapPin size={12} /> {proj.address}
                                </p>
                                <div className="mt-auto flex gap-2 pt-4">
                                    <Link
                                        href={`/dashboard/projects/${proj.id}`}
                                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#061827] px-3 py-2 text-xs font-bold text-white"
                                    >
                                        <Edit3 size={13} /> Edit Sections
                                    </Link>
                                    <Link
                                        href={`/projects/${proj.slug}`}
                                        target="_blank"
                                        className="inline-flex items-center justify-center rounded-xl border border-[#061827]/20 px-3 py-2 text-xs font-semibold"
                                    >
                                        <ExternalLink size={13} />
                                    </Link>
                                </div>
                            </div>
                        </article>
                    ))}
                </div>
            )}
        </div>
    );
}
