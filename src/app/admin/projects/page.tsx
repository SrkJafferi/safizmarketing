import Link from "next/link";
import { Edit3, ExternalLink, MapPin, PlusCircle } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import type { ProjectRow } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminProjectsPage() {
    const supabase = await createClient();
    const { data } = await supabase
        .from("projects")
        .select("*")
        .order("featured", { ascending: false })
        .order("created_at", { ascending: false });

    const projects = (data ?? []) as ProjectRow[];

    return (
        <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h2 className="text-2xl font-semibold text-[#061827]">Projects Management</h2>
                    <p className="text-sm text-[#68727a]">
                        Edit every section of each project — overview, categories, amenities, gallery, floor plans, location map, and brochure PDF.
                    </p>
                </div>
                <Link
                    href="/admin/projects/new"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#c3a77a] px-4 py-2.5 text-xs font-bold text-[#061827] hover:bg-[#d8c09a]"
                >
                    <PlusCircle size={15} /> Create Project
                </Link>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {projects.map((proj) => (
                    <article
                        key={proj.id}
                        className="flex flex-col overflow-hidden rounded-2xl border border-[#061827]/10 bg-white shadow-sm"
                    >
                        <div className="relative h-44 bg-[#f4f1ea]">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                                src={proj.cover?.src || "/images/hero-residence.jpg"}
                                alt={proj.name}
                                className="h-full w-full object-cover"
                            />
                            <span className="absolute left-3 top-3 rounded-full bg-[#061827]/85 px-2.5 py-1 text-[10px] font-bold uppercase text-[#d8c09a]">
                                {proj.status}
                            </span>
                        </div>
                        <div className="flex flex-1 flex-col p-5">
                            <h3 className="text-lg font-semibold text-[#061827]">{proj.name}</h3>
                            <p className="mt-1 flex items-center gap-1 text-xs text-[#68727a]">
                                <MapPin size={12} /> {proj.address}
                            </p>
                            <p className="mt-2 line-clamp-2 text-xs text-[#68727a]">
                                {proj.overview || proj.project_type}
                            </p>
                            <div className="mt-auto flex gap-2 pt-4">
                                <Link
                                    href={`/admin/projects/${proj.id}`}
                                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#061827] px-3 py-2 text-xs font-bold text-white hover:bg-[#0e2d47]"
                                >
                                    <Edit3 size={13} /> Edit Sections
                                </Link>
                                <Link
                                    href={`/projects/${proj.slug}`}
                                    target="_blank"
                                    className="inline-flex items-center justify-center rounded-xl border border-[#061827]/20 px-3 py-2 text-xs font-semibold hover:bg-[#f4f1ea]"
                                    title="View live project"
                                >
                                    <ExternalLink size={13} />
                                </Link>
                            </div>
                        </div>
                    </article>
                ))}
            </div>
        </div>
    );
}
