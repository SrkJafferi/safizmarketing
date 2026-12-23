"use client";

import { useEffect } from "react";

export function PropertyViewTracker({ propertyId }: { propertyId: string }) {
    useEffect(() => {
        if (!propertyId) return;
        const key = `safiz_viewed_${propertyId}`;
        try {
            if (sessionStorage.getItem(key)) return;
            sessionStorage.setItem(key, "1");
        } catch {
            // ignore storage errors
        }
        fetch(`/api/properties/${encodeURIComponent(propertyId)}/view`, {
            method: "POST",
        }).catch(() => {});
    }, [propertyId]);

    return null;
}
