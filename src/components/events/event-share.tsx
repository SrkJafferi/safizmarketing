"use client";

import { useState } from "react";
import { Check, Link2, MessageCircle } from "lucide-react";
import styles from "./event-share.module.css";

export function EventShareButtons({
    title,
    path,
    message,
}: {
    title: string;
    path: string;
    message: string;
}) {
    const [copied, setCopied] = useState(false);

    async function copyLink() {
        const url = `${window.location.origin}${path}`;
        try {
            await navigator.clipboard.writeText(url);
            setCopied(true);
            window.setTimeout(() => setCopied(false), 2200);
        } catch {
            window.prompt("Copy this link to share:", url);
        }
    }

    function shareOnWhatsApp() {
        const url = `${window.location.origin}${path}`;
        const href = `https://wa.me/?text=${encodeURIComponent(`${message} ${url}`)}`;
        window.open(href, "_blank", "noopener,noreferrer");
    }

    return (
        <div className={styles.actions}>
            <button
                type="button"
                className={styles.whatsapp}
                onClick={shareOnWhatsApp}
                aria-label={`Share ${title} on WhatsApp`}
            >
                <MessageCircle size={16} aria-hidden="true" /> Share on WhatsApp
            </button>
            <button type="button" className={styles.copy} onClick={copyLink} aria-live="polite">
                {copied ? <Check size={16} aria-hidden="true" /> : <Link2 size={16} aria-hidden="true" />}
                {copied ? "Link copied" : "Copy link"}
            </button>
        </div>
    );
}
