"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, LayoutDashboard, X } from "lucide-react";
import { useAuth } from "@/components/providers/auth-provider";
import { AuthForm } from "@/components/auth/auth-form";
import { SellPropertyForm } from "@/components/marketplace/sell-property-form";
import { useSiteScrollControl } from "@/components/layout/site-smooth-scroll";
import type { PropertyRow } from "@/types/database";

export function SellPropertyModal() {
    const { user, profile, sellModalOpen, authModalMode, closeSellModal, refreshProfile } =
        useAuth();
    const { stopScroll, startScroll } = useSiteScrollControl();
    const [createdProperty, setCreatedProperty] = useState<PropertyRow | null>(null);
    const [projects, setProjects] = useState<{ id: string; name: string }[]>([]);

    const handleClose = () => {
        setCreatedProperty(null);
        closeSellModal();
    };

    useEffect(() => {
        if (!sellModalOpen) return;
        const prev = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        stopScroll();

        fetch("/api/projects")
            .then((r) => (r.ok ? r.json() : { projects: [] }))
            .then((json) => {
                if (Array.isArray(json.projects)) {
                    setProjects(
                        json.projects.map((p: { id: string; name: string }) => ({
                            id: p.id,
                            name: p.name,
                        })),
                    );
                }
            })
            .catch(() => {});

        return () => {
            document.body.style.overflow = prev;
            startScroll();
        };
    }, [sellModalOpen, stopScroll, startScroll]);

    if (!sellModalOpen) return null;

    return (
        <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-[#061827]/75 p-3 backdrop-blur-sm sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-labelledby="sell-modal-title"
            data-lenis-prevent
            onClick={(e) => {
                if (e.target === e.currentTarget) handleClose();
            }}
        >
            <div
                className="relative flex max-h-[92dvh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-[#ffffff] shadow-2xl"
                data-lenis-prevent
            >
                {/* Header */}
                <div className="flex shrink-0 items-start justify-between gap-4 border-b border-[#c3a77a]/30 bg-[#061827] px-6 py-5 text-[#f8f6f1]">
                    <div>
                        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#d8c09a]">
                            {user ? "Sell / List Property" : "Account Required"}
                        </p>
                        <h2 id="sell-modal-title" className="mt-1 text-xl font-semibold sm:text-2xl">
                            {createdProperty
                                ? "Listing Published Successfully!"
                                : user
                                  ? "List Your Property on SAFIZ MARKETING"
                                  : "Login or Sign Up to Sell Property"}
                        </h2>
                    </div>
                    <button
                        type="button"
                        onClick={handleClose}
                        aria-label="Close modal"
                        className="rounded-lg border border-white/20 p-2 text-white/80 transition hover:bg-white/10 hover:text-white"
                    >
                        <X size={18} />
                    </button>
                </div>

                {/* Body */}
                <div
                    className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 py-6"
                    data-lenis-prevent
                >
                    {!user ? (
                        <div>
                            <p className="mb-5 text-sm leading-relaxed text-[#68727a]">
                                Please create a free account or log in to list your property for
                                sale or rent. Once logged in, you will get access to your{" "}
                                <strong className="text-[#061827]">Seller Dashboard</strong> and
                                the complete property listing form.
                            </p>
                            <AuthForm
                                initialMode={authModalMode}
                                defaultRole="seller"
                                compact
                                onSuccess={() => {
                                    refreshProfile();
                                }}
                            />
                        </div>
                    ) : createdProperty ? (
                        <div className="py-6 text-center">
                            <CheckCircle2
                                size={54}
                                className="mx-auto text-emerald-600"
                            />
                            <h3 className="mt-4 text-2xl font-semibold text-[#061827]">
                                {createdProperty.title}
                            </h3>
                            <p className="mx-auto mt-2 max-w-md text-sm text-[#68727a]">
                                Your listing is now live on SAFIZ MARKETING. Buyers can view it
                                and send you direct messages.
                            </p>
                            <div className="mt-6 flex flex-wrap justify-center gap-3">
                                <Link
                                    href={`/properties/${createdProperty.slug}`}
                                    onClick={handleClose}
                                    className="rounded-xl bg-[#c3a77a] px-5 py-3 text-sm font-bold text-[#061827] hover:bg-[#d8c09a]"
                                >
                                    View Live Listing
                                </Link>
                                <Link
                                    href="/dashboard"
                                    onClick={handleClose}
                                    className="inline-flex items-center gap-2 rounded-xl bg-[#061827] px-5 py-3 text-sm font-bold text-white hover:bg-[#0e2d47]"
                                >
                                    <LayoutDashboard size={16} />
                                    Open Seller Dashboard
                                </Link>
                            </div>
                        </div>
                    ) : (
                        <div>
                            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#c3a77a]/35 bg-[#f8f6f1] px-4 py-3 text-sm">
                                <div>
                                    <span className="text-[#68727a]">Signed in as </span>
                                    <strong className="text-[#061827]">
                                        {profile?.full_name || user.email}
                                    </strong>
                                </div>
                                <div className="flex flex-wrap items-center gap-2">
                                    <Link
                                        href="/dashboard"
                                        onClick={handleClose}
                                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#061827] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#0e2d47]"
                                    >
                                        <LayoutDashboard size={13} />
                                        Seller Dashboard
                                    </Link>
                                    <Link
                                        href="/packages"
                                        onClick={handleClose}
                                        className="rounded-lg border border-[#c3a77a] px-3 py-1.5 text-xs font-semibold text-[#8b7654] hover:bg-[#c3a77a]/15"
                                    >
                                        View Packages
                                    </Link>
                                </div>
                            </div>

                            <SellPropertyForm
                                userId={user.id}
                                projects={projects}
                                compact
                                onCancel={handleClose}
                                onSaved={(prop) => setCreatedProperty(prop)}
                            />
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
