"use client";

import { useState } from "react";
import { Check, Heart, Share2 } from "lucide-react";
import { useAuth } from "@/components/providers/auth-provider";
import { MessageSellerButton } from "@/components/marketplace/message-seller-button";
import { ShareButton } from "@/components/marketplace/share-button";

export function FavoriteShareIcons({
    propertyId,
    projectId,
    title,
    shareUrl,
}: {
    propertyId?: string;
    projectId?: string;
    title: string;
    shareUrl?: string;
}) {
    const { favoritePropertyIds, favoriteProjectIds, toggleFavorite } = useAuth();
    const [copied, setCopied] = useState(false);

    const saved = propertyId
        ? favoritePropertyIds.has(propertyId)
        : projectId
          ? favoriteProjectIds.has(projectId)
          : false;

    async function handleShare() {
        const url = shareUrl
            ? new URL(shareUrl, window.location.origin).href
            : window.location.href;

        if (navigator.share) {
            try {
                await navigator.share({ title, url });
                return;
            } catch {
                // fallback to clipboard
            }
        }
        try {
            await navigator.clipboard.writeText(url);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            window.prompt("Copy this link to share:", url);
        }
    }

    return (
        <div className="flex shrink-0 items-center gap-2">
            <button
                type="button"
                onClick={() => toggleFavorite({ propertyId, projectId })}
                aria-pressed={saved}
                aria-label={saved ? "Remove from favourites" : "Save to favourites"}
                title={saved ? "Saved to favourites" : "Save to favourites"}
                className={`inline-flex h-9 w-9 items-center justify-center rounded-xl border transition ${
                    saved
                        ? "border-[#c3a77a] bg-[#c3a77a]/15 text-[#9c7a3e]"
                        : "border-[#061827]/15 bg-[#f8f6f1] text-[#061827] hover:border-[#c3a77a] hover:bg-[#fbf2df]"
                }`}
            >
                <Heart
                    size={16}
                    fill={saved ? "#c3a77a" : "none"}
                    stroke={saved ? "#9c7a3e" : "currentColor"}
                />
            </button>
            <button
                type="button"
                onClick={handleShare}
                aria-label={copied ? "Link copied" : `Share ${title}`}
                title={copied ? "Link copied!" : "Share property"}
                className={`inline-flex h-9 w-9 items-center justify-center rounded-xl border transition ${
                    copied
                        ? "border-emerald-300 bg-emerald-50 text-emerald-700"
                        : "border-[#061827]/15 bg-[#f8f6f1] text-[#061827] hover:border-[#c3a77a] hover:bg-[#fbf2df]"
                }`}
            >
                {copied ? <Check size={16} /> : <Share2 size={16} />}
            </button>
        </div>
    );
}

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
