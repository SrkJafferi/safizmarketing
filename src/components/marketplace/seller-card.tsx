"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Building2, MessageCircle, Phone, ShieldCheck } from "lucide-react";
import { whatsappLink } from "@/lib/whatsapp";

export type PublicSellerDTO = {
    id: string;
    fullName: string;
    companyName: string | null;
    phone: string | null;
    bio: string | null;
    isVerified: boolean;
    listingsCount: number;
};

export function SellerCard({
    seller,
    propertyTitle,
}: {
    seller: PublicSellerDTO;
    propertyTitle: string;
}) {
    const [showPhone, setShowPhone] = useState(false);

    const initials = (seller.companyName || seller.fullName || "S")
        .split(" ")
        .map((p) => p[0])
        .join("")
        .slice(0, 2)
        .toUpperCase();

    const cleanPhone = seller.phone ? seller.phone.replace(/[^\d+]/g, "") : "";
    const waDigits = seller.phone ? seller.phone.replace(/\D/g, "") : "";
    const waUrl = waDigits
        ? `https://wa.me/${waDigits.startsWith("0") ? "92" + waDigits.slice(1) : waDigits}?text=${encodeURIComponent(`Hello, I am interested in "${propertyTitle}" listed on SAFIZ MARKETING.`)}`
        : whatsappLink(`Hello SAFIZ MARKETING, I am interested in "${propertyTitle}".`);

    return (
        <aside className="rounded-2xl border border-[#c3a77a]/35 bg-white p-5 shadow-sm">
            <div className="flex items-start gap-3.5">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#061827] text-sm font-bold text-[#d8c09a]">
                    {initials}
                </span>
                <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                        <h3 className="truncate text-base font-semibold text-[#061827]">
                            {seller.companyName || seller.fullName}
                        </h3>
                        {seller.isVerified && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                                <ShieldCheck size={12} /> Verified
                            </span>
                        )}
                    </div>
                    {seller.companyName && (
                        <p className="text-xs text-[#68727a]">{seller.fullName}</p>
                    )}
                    <p className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-[#8b7654]">
                        <Building2 size={12} />
                        {seller.listingsCount}{" "}
                        {seller.listingsCount === 1 ? "active listing" : "active listings"}
                    </p>
                </div>
            </div>

            {seller.bio && (
                <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-[#68727a]">
                    {seller.bio}
                </p>
            )}

            <div className="mt-4 flex flex-wrap gap-2">
                {seller.phone && (
                    <button
                        type="button"
                        onClick={() => setShowPhone((v) => !v)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[#061827]/20 bg-[#f8f6f1] px-3.5 py-2 text-xs font-semibold text-[#061827] hover:border-[#c3a77a]"
                    >
                        <Phone size={13} />
                        {showPhone ? (
                            <a href={`tel:${cleanPhone}`} onClick={(e) => e.stopPropagation()}>
                                {seller.phone}
                            </a>
                        ) : (
                            "Show Phone"
                        )}
                    </button>
                )}
                <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#1DA851] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#199748]"
                >
                    <MessageCircle size={13} />
                    WhatsApp Seller
                </a>
            </div>

            <Link
                href={`/properties?seller=${encodeURIComponent(seller.id)}&purpose=all`}
                className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#061827] hover:text-[#8b7654]"
            >
                View all listings by this seller <ArrowRight size={13} />
            </Link>
        </aside>
    );
}
