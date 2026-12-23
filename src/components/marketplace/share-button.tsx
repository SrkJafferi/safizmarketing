"use client";

import { useState } from "react";
import { Check, Share2 } from "lucide-react";

export function ShareButton({
    title,
    url,
    className = "",
    label = "Share",
}: {
    title: string;
    url?: string;
    className?: string;
    label?: string;
}) {
    const [copied, setCopied] = useState(false);

    async function handleShare() {
        const shareUrl = url
            ? new URL(url, window.location.origin).href
            : window.location.href;

        if (navigator.share) {
            try {
                await navigator.share({ title, url: shareUrl });
                return;
            } catch {
                // User cancelled or unsupported — fall through to copy
            }
        }

        try {
            await navigator.clipboard.writeText(shareUrl);
            setCopied(true);
            setTimeout(() => setCopied(false), 2200);
        } catch {
            window.prompt("Copy this link to share:", shareUrl);
        }
    }

    return (
        <button
            type="button"
            onClick={handleShare}
            className={`inline-flex items-center justify-center gap-2 rounded-xl border border-[#061827]/20 bg-white px-4 py-2.5 text-sm font-semibold text-[#061827] transition hover:border-[#c3a77a] hover:bg-[#f8f6f1] ${className}`}
            aria-label={`Share ${title}`}
        >
            {copied ? <Check size={16} className="text-emerald-600" /> : <Share2 size={16} />}
            <span>{copied ? "Link Copied!" : label}</span>
        </button>
    );
}
