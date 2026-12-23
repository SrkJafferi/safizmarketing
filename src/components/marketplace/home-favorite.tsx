"use client";

import { useState } from "react";
import { Heart } from "lucide-react";
import { useAuth } from "@/components/providers/auth-provider";

export function HomeFavorite({
    unitLabel,
    propertyId,
    projectId,
}: {
    unitLabel: string;
    propertyId?: string;
    projectId?: string;
}) {
    const { favoritePropertyIds, favoriteProjectIds, toggleFavorite } = useAuth();
    const [busy, setBusy] = useState(false);

    const saved = propertyId
        ? favoritePropertyIds.has(propertyId)
        : projectId
          ? favoriteProjectIds.has(projectId)
          : false;

    async function handleClick() {
        if (busy) return;
        setBusy(true);
        try {
            await toggleFavorite({ propertyId, projectId });
        } finally {
            setBusy(false);
        }
    }

    return (
        <button
            className="rh-favorite"
            type="button"
            disabled={busy}
            aria-pressed={saved}
            aria-label={`${saved ? "Unsave" : "Save"} ${unitLabel}`}
            onClick={handleClick}
            title={saved ? "Saved to favourites" : "Save to favourites"}
        >
            <Heart
                fill={saved ? "#c3a77a" : "none"}
                stroke={saved ? "#c3a77a" : "currentColor"}
            />
        </button>
    );
}
