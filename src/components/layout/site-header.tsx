"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
    Building2,
    ChevronDown,
    Crown,
    Heart,
    Home,
    KeyRound,
    Landmark,
    LayoutDashboard,
    LogOut,
    Map,
    Menu,
    PlusCircle,
    Shield,
    Sparkles,
    Store,
    User,
    X,
} from "lucide-react";
import { BrandLogoLink } from "@/components/layout/brand-logo";
import { useAuth } from "@/components/providers/auth-provider";
import { primaryNav } from "@/lib/site";

const PROPERTY_MENU_ITEMS = [
    { label: "All Properties", href: "/properties?purpose=all", icon: Building2, desc: "Browse every listing" },
    { label: "For Sale", href: "/properties?purpose=sale", icon: Home, desc: "Buy homes & commercial" },
    { label: "For Rent", href: "/properties?purpose=rent", icon: KeyRound, desc: "Monthly rentals" },
    { label: "Airbnb / Short-Term", href: "/properties?purpose=airbnb", icon: Sparkles, desc: "Daily & vacation stays" },
    { label: "Houses & Villas", href: "/properties?category=house|villa", icon: Home, desc: "Independent homes" },
    { label: "Apartments", href: "/properties?category=apartment", icon: Building2, desc: "Flats & tower units" },
    { label: "Penthouses", href: "/properties?category=penthouse", icon: Crown, desc: "Luxury sky residences" },
    { label: "Plots & Land", href: "/properties?category=plot", icon: Map, desc: "Residential & commercial" },
    { label: "Shops & Offices", href: "/properties?type=commercial", icon: Store, desc: "Retail & workspaces" },
    { label: "Commercial Plazas", href: "/properties?category=commercial", icon: Landmark, desc: "Buildings & showrooms" },
];

export function SiteHeader() {
    const pathname = usePathname();
    const { user, profile, openSellModal, signOut } = useAuth();
    const useHomeHeader =
        pathname === "/" ||
        pathname.startsWith("/properties") ||
        pathname.startsWith("/projects") ||
        pathname === "/about" ||
        pathname === "/contact" ||
        pathname.startsWith("/developers") ||
        pathname === "/calculator" ||
        pathname.startsWith("/events") ||
        pathname === "/list-your-property" ||
        pathname === "/packages" ||
        pathname === "/auth";
    const [open, setOpen] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);
    const [catOpen, setCatOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const trigger = useRef<HTMLButtonElement>(null);
    const dialog = useRef<HTMLDialogElement>(null);

    useEffect(() => {
        const fn = () => setScrolled(window.scrollY > 20);
        fn();
        window.addEventListener("scroll", fn, { passive: true });
        return () => window.removeEventListener("scroll", fn);
    }, []);

    useEffect(() => {
        const previous = document.body.style.overflow;
        if (open) document.body.style.overflow = "hidden";
        return () => {
            document.body.style.overflow = previous;
        };
    }, [open]);

    function close() {
        dialog.current?.close();
        setOpen(false);
        trigger.current?.focus();
    }

    function show() {
        dialog.current?.showModal();
        setOpen(true);
    }

    return (
        <header
            className={`market-header ${useHomeHeader ? "reference-home-header" : ""} ${scrolled ? "header-scrolled" : ""}`}
        >
            <div className="market-header-inner">
                <BrandLogoLink variant={useHomeHeader ? "reverse" : "default"} />
                <nav aria-label="Primary navigation">
                    <ul>
                        {primaryNav.map((item) => {
                            if (item.href === "/properties") {
                                return (
                                    <li
                                        key={item.href}
                                        className="relative"
                                        onMouseEnter={() => setCatOpen(true)}
                                        onMouseLeave={() => setCatOpen(false)}
                                    >
                                        <Link
                                            aria-current={pathname.startsWith("/properties") ? "page" : undefined}
                                            href="/properties"
                                            onClick={() => setCatOpen(false)}
                                        >
                                            <span>Properties</span>
                                            <ChevronDown size={13} className="shrink-0 opacity-80" />
                                        </Link>

                                        {catOpen && (
                                            <div className="absolute left-1/2 top-full z-50 w-[520px] -translate-x-1/2 pt-2">
                                                <div className="overflow-hidden rounded-2xl border border-[#c3a77a]/35 bg-white p-3 text-[#061827] shadow-2xl">
                                                    <div className="mb-2 flex items-center justify-between border-b border-[#061827]/10 px-2 pb-2.5">
                                                        <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#8b7654]">
                                                            Browse by Category & Purpose
                                                        </span>
                                                        <Link
                                                            href="/properties?purpose=airbnb"
                                                            onClick={() => setCatOpen(false)}
                                                            className="inline-flex items-center gap-1 rounded-full bg-[#c3a77a] px-3 py-1 text-[11px] font-bold !text-[#061827] transition hover:bg-[#d8c09a]"
                                                        >
                                                            Airbnb Stays →
                                                        </Link>
                                                    </div>
                                                    <div className="grid grid-cols-2 gap-1">
                                                        {PROPERTY_MENU_ITEMS.map(({ label, href, icon: Icon, desc }) => (
                                                            <Link
                                                                key={href}
                                                                href={href}
                                                                onClick={() => setCatOpen(false)}
                                                                className="flex items-start gap-2.5 rounded-xl px-2.5 py-2 text-left !text-[#061827] transition hover:bg-[#f8f6f1]"
                                                            >
                                                                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#f4f1ea] text-[#8b7654]">
                                                                    <Icon size={15} />
                                                                </span>
                                                                <span className="min-w-0">
                                                                    <span className="block text-xs font-bold text-[#061827]">
                                                                        {label}
                                                                    </span>
                                                                    <span className="block text-[10px] text-[#68727a]">
                                                                        {desc}
                                                                    </span>
                                                                </span>
                                                            </Link>
                                                        ))}
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </li>
                                );
                            }
                            return (
                                <li key={item.href}>
                                    <Link
                                        aria-current={
                                            (
                                                item.href === "/"
                                                    ? pathname === "/"
                                                    : pathname.startsWith(item.href)
                                            )
                                                ? "page"
                                                : undefined
                                        }
                                        href={item.href}
                                    >
                                        {item.label}
                                    </Link>
                                </li>
                            );
                        })}
                    </ul>
                </nav>
                <div className="header-actions" style={{ gap: "10px" }}>
                    {user ? (
                        <div className="relative">
                            <button
                                type="button"
                                onClick={() => setMenuOpen((v) => !v)}
                                className="inline-flex items-center gap-2 rounded-xl border border-[#c3a77a]/45 bg-[#061827]/70 px-3 py-2 text-xs font-semibold text-[#f8f6f1] backdrop-blur transition hover:border-[#c3a77a]"
                                aria-expanded={menuOpen}
                                aria-label="Account menu"
                            >
                                <User size={15} className="text-[#d8c09a]" />
                                <span className="hidden max-w-[100px] truncate lg:inline">
                                    {profile?.full_name?.split(" ")[0] || "Account"}
                                </span>
                            </button>
                            {menuOpen && (
                                <div
                                    className="absolute right-0 top-[calc(100%+8px)] z-50 w-56 overflow-hidden rounded-xl border border-[#061827]/12 bg-white py-1.5 text-[#061827] shadow-xl"
                                    onMouseLeave={() => setMenuOpen(false)}
                                >
                                    <div className="border-b border-[#061827]/10 px-4 py-2.5">
                                        <p className="truncate text-xs font-bold">
                                            {profile?.full_name || "Member"}
                                        </p>
                                        <p className="truncate text-[11px] text-[#68727a]">
                                            {profile?.email || user.email}
                                        </p>
                                    </div>
                                    <Link
                                        href="/dashboard"
                                        onClick={() => setMenuOpen(false)}
                                        className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-semibold hover:bg-[#f8f6f1]"
                                    >
                                        <LayoutDashboard size={14} className="text-[#8b7654]" />
                                        Seller Dashboard
                                    </Link>
                                    <Link
                                        href="/buyer"
                                        onClick={() => setMenuOpen(false)}
                                        className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-semibold hover:bg-[#f8f6f1]"
                                    >
                                        <Heart size={14} className="text-[#8b7654]" />
                                        Buyer Portal & Saved
                                    </Link>
                                    {profile?.role === "admin" && (
                                        <Link
                                            href="/admin"
                                            onClick={() => setMenuOpen(false)}
                                            className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-semibold text-[#061827] hover:bg-[#f8f6f1]"
                                        >
                                            <Shield size={14} className="text-[#c3a77a]" />
                                            Admin Portal
                                        </Link>
                                    )}
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setMenuOpen(false);
                                            signOut();
                                        }}
                                        className="flex w-full items-center gap-2.5 border-t border-[#061827]/10 px-4 py-2.5 text-left text-xs font-semibold text-red-600 hover:bg-red-50"
                                    >
                                        <LogOut size={14} />
                                        Logout
                                    </button>
                                </div>
                            )}
                        </div>
                    ) : (
                        <Link
                            href="/auth"
                            className="hidden items-center gap-1.5 rounded-xl border border-white/25 px-3 py-2 text-xs font-semibold text-[#f8f6f1] transition hover:border-[#c3a77a] lg:inline-flex"
                        >
                            <User size={14} className="text-[#d8c09a]" />
                            Login
                        </Link>
                    )}

                    <button
                        type="button"
                        onClick={() => openSellModal("login")}
                        className="rh-header-contact"
                        style={{
                            background: "#c3a77a",
                            color: "#061827",
                            borderColor: "#c3a77a",
                            fontWeight: 700,
                            padding: "10px 18px",
                            borderRadius: "12px",
                            cursor: "pointer",
                            whiteSpace: "nowrap",
                        }}
                    >
                        <PlusCircle size={17} />
                        Sell Property
                    </button>

                    <button
                        ref={trigger}
                        className="menu-trigger"
                        onClick={show}
                        aria-expanded={open}
                        aria-controls="mobile-menu"
                        aria-label="Open menu"
                    >
                        <Menu size={24} />
                    </button>
                </div>
            </div>
            <dialog
                id="mobile-menu"
                aria-label="Site menu"
                ref={dialog}
                className="mobile-menu"
                onCancel={(e) => {
                    e.preventDefault();
                    close();
                }}
                onClose={() => {
                    setOpen(false);
                    trigger.current?.focus();
                }}
            >
                <div className="mobile-menu-top">
                    <BrandLogoLink />
                    <button autoFocus onClick={close} aria-label="Close menu">
                        <X />
                    </button>
                </div>
                <nav aria-label="Mobile navigation">
                    {primaryNav.map((item, i) => (
                        <Link key={item.href} onClick={close} href={item.href}>
                            <span>0{i + 1}</span>
                            {item.label}
                        </Link>
                    ))}
                </nav>
                <div className="my-4 border-y border-[#061827]/10 py-3">
                    <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-[#8b7654]">
                        Property Categories
                    </p>
                    <div className="flex flex-wrap gap-2">
                        {[
                            { label: "Airbnb Stays", href: "/properties?purpose=airbnb" },
                            { label: "Houses", href: "/properties?category=house" },
                            { label: "Apartments", href: "/properties?category=apartment" },
                            { label: "Villas", href: "/properties?category=villa" },
                            { label: "Penthouses", href: "/properties?category=penthouse" },
                            { label: "Plots", href: "/properties?category=plot" },
                            { label: "Shops", href: "/properties?category=shop" },
                            { label: "Offices", href: "/properties?category=office" },
                        ].map((cat) => (
                            <Link
                                key={cat.href}
                                href={cat.href}
                                onClick={close}
                                className="rounded-full border border-[#061827]/15 bg-[#f8f6f1] px-3 py-1.5 text-xs font-semibold text-[#061827]"
                            >
                                {cat.label}
                            </Link>
                        ))}
                    </div>
                </div>
                <button
                    type="button"
                    className="market-button"
                    style={{ width: "100%", justifyContent: "center" }}
                    onClick={() => {
                        close();
                        openSellModal("login");
                    }}
                >
                    <PlusCircle size={17} /> Sell Property
                </button>
                <div style={{ display: "grid", gap: "10px", marginTop: "14px" }}>
                    {user ? (
                        <>
                            <Link className="text-link" onClick={close} href="/dashboard">
                                <LayoutDashboard size={17} /> Seller Dashboard
                            </Link>
                            <Link className="text-link" onClick={close} href="/buyer">
                                <Heart size={17} /> Buyer Portal & Saved
                            </Link>
                            {profile?.role === "admin" && (
                                <Link className="text-link" onClick={close} href="/admin">
                                    <Shield size={17} /> Admin Portal
                                </Link>
                            )}
                            <button
                                type="button"
                                className="text-link"
                                style={{ color: "#b91c1c" }}
                                onClick={() => {
                                    close();
                                    signOut();
                                }}
                            >
                                <LogOut size={17} /> Logout
                            </button>
                        </>
                    ) : (
                        <Link className="text-link" onClick={close} href="/auth">
                            <User size={17} /> Login / Create Account
                        </Link>
                    )}
                </div>
            </dialog>
        </header>
    );
}
