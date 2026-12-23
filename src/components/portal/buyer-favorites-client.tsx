"use client";

import { useState } from "react";
import Link from "next/link";
import { Building2, Heart, Trash2 } from "lucide-react";
import { ShareButton } from "@/components/marketplace/share-button";
import { MessageSellerButton } from "@/components/marketplace/message-seller-button";
import { formatNumber } from "@/lib/format";
import type { ProjectRow, PropertyRow } from "@/types/database";

type FavoriteItem = {
    id: string;
    property_id: string | null;
    project_id: string | null;
    properties?: PropertyRow | null;
    projects?: ProjectRow | null;
};

export function BuyerFavoritesClient({ initialFavorites }: { initialFavorites: FavoriteItem[] }) {
    const [favorites, setFavorites] = useState(initialFavorites);

    async function removeFav(item: FavoriteItem) {
        const qs = item.property_id
            ? `property_id=${encodeURIComponent(item.property_id)}`
            : `project_id=${encodeURIComponent(item.project_id || "")}`;
        const res = await fetch(`/api/favorites?${qs}`, { method: "DELETE" });
        if (res.ok) setFavorites((prev) => prev.filter((f) => f.id !== item.id));
    }

    if (favorites.length === 0) {
        return (
            <div className="rounded-2xl border border-[#061827]/10 bg-white px-6 py-16 text-center">
                <Heart size={42} className="mx-auto text-[#c3a77a]" />
                <h3 className="mt-3 text-lg font-semibold text-[#061827]">
                    No favourite properties saved yet
                </h3>
                <p className="mt-1 text-sm text-[#68727a]">
                    Click the heart icon on any property or project while browsing to save it here.
                </p>
                <Link
                    href="/properties"
                    className="mt-5 inline-flex rounded-xl bg-[#061827] px-5 py-2.5 text-sm font-bold text-white"
                >
                    Explore Properties
                </Link>
            </div>
        );
    }

    return (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {favorites.map((fav) => {
                const prop = fav.properties;
                const proj = fav.projects;
                const title = prop
                    ? prop.title || prop.unit_number
                    : proj?.name || "Saved Item";
                const href = prop ? `/properties/${prop.slug}` : `/projects/${proj?.slug}`;
                const img = prop
                    ? prop.images?.[0]?.src || "/images/hero-residence.jpg"
                    : proj?.cover?.src || "/images/hero-residence.jpg";
                return (
                    <article
                        key={fav.id}
                        className="overflow-hidden rounded-2xl border border-[#061827]/10 bg-white shadow-sm"
                    >
                        <Link href={href} className="relative block h-48 bg-gray-100">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={img} alt={title} className="h-full w-full object-cover" />
                        </Link>
                        <div className="p-4">
                            <p className="text-[10px] font-bold uppercase tracking-wider text-[#8b7654]">
                                {prop ? prop.property_category : "Project"}
                            </p>
                            <h3 className="mt-1 text-base font-semibold text-[#061827]">
                                <Link href={href}>{title}</Link>
                            </h3>
                            {prop && (
                                <p className="mt-1 text-sm font-bold text-[#061827]">
                                    Rs {formatNumber(Number(prop.price || 0))}
                                </p>
                            )}
                            <p className="mt-1 flex items-center gap-1 text-xs text-[#68727a]">
                                <Building2 size={12} />
                                {prop ? `${prop.area}, ${prop.city}` : proj?.address}
                            </p>
                            <div className="mt-4 flex flex-wrap gap-2">
                                <MessageSellerButton
                                    propertyId={prop?.id}
                                    projectId={proj?.id}
                                    subject={title}
                                    label="Message"
                                    className="!px-3 !py-2 !text-xs"
                                />
                                <ShareButton
                                    title={title}
                                    url={href}
                                    className="!px-3 !py-2 !text-xs"
                                />
                                <button
                                    type="button"
                                    onClick={() => removeFav(fav)}
                                    className="rounded-xl border border-red-200 px-3 py-2 text-red-600 hover:bg-red-50"
                                    title="Remove favourite"
                                >
                                    <Trash2 size={14} />
                                </button>
                            </div>
                        </div>
                    </article>
                );
            })}
        </div>
    );
}
