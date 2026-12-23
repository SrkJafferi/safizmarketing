"use client";

import { Heart } from "lucide-react";
import { useAuth } from "@/components/providers/auth-provider";
import { MessageSellerButton } from "@/components/marketplace/message-seller-button";
import { ShareButton } from "@/components/marketplace/share-button";

export function PropertyDetailActions({
    propertyId,
    projectId,
    title,
    shareUrl,
    dark = false,
}: {
    propertyId?: string;
    projectId?: string;
    title: string;
    shareUrl?: string;
    dark?: boolean;
}) {
    const { favoritePropertyIds, favoriteProjectIds, toggleFavorite } = useAuth();
    const saved = propertyId
        ? favoritePropertyIds.has(propertyId)
        : projectId
          ? favoriteProjectIds.has(projectId)
          : false;

    return (
        <div className="mt-4 flex flex-wrap gap-2.5">
            <MessageSellerButton
                propertyId={propertyId}
                projectId={projectId}
                subject={title}
                label="Message Seller"
                className={dark ? "!bg-[#c3a77a] !text-[#061827] hover:!bg-[#d8c09a]" : ""}
            />
            <button
                type="button"
                onClick={() => toggleFavorite({ propertyId, projectId })}
                className={`inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${
                    saved
                        ? "border-[#c3a77a] bg-[#c3a77a]/15 text-[#8b7654]"
                        : dark
                          ? "border-white/25 bg-white/10 text-white hover:border-[#c3a77a]"
                          : "border-[#061827]/20 bg-white text-[#061827] hover:border-[#c3a77a]"
                }`}
            >
                <Heart
                    size={16}
                    fill={saved ? "#c3a77a" : "none"}
                    stroke={saved ? "#c3a77a" : "currentColor"}
                />
                <span>{saved ? "Saved" : "Favourite"}</span>
            </button>
            <ShareButton
                title={title}
                url={shareUrl}
                className={dark ? "!border-white/25 !bg-white/10 !text-white hover:!border-[#c3a77a]" : ""}
            />
        </div>
    );
}
