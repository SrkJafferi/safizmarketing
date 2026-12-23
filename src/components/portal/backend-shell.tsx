"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
    Bell,
    Building2,
    ChevronDown,
    Crown,
    ExternalLink,
    FolderKanban,
    Heart,
    LayoutDashboard,
    LogOut,
    Mail,
    Menu,
    MessageSquareText,
    PanelLeftClose,
    PanelLeftOpen,
    Search,
    Shield,
    User,
    Users,
    X,
} from "lucide-react";
import { BrandLogo } from "@/components/layout/brand-logo";
import { useAuth } from "@/components/providers/auth-provider";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import type { ProfileRow } from "@/types/database";

type PortalKind = "admin" | "seller" | "buyer";

type NavItem = {
    href: string;
    label: string;
    icon: typeof LayoutDashboard;
    exact?: boolean;
};

type NotificationItem = {
    id: string;
    title: string;
    subtitle: string;
    href: string;
    time: string;
    unread: boolean;
};

type SearchResults = {
    properties: { id: string; slug: string; title: string; unit_number: string; city: string; area: string }[];
    projects: { id: string; slug: string; name: string; city: string; area: string }[];
    users: { id: string; full_name: string; email: string; role: string }[];
};

const NAV_CONFIG: Record<PortalKind, NavItem[]> = {
    admin: [
        { href: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
        { href: "/admin/properties", label: "Properties", icon: Building2 },
        { href: "/admin/projects", label: "Projects", icon: FolderKanban },
        { href: "/admin/developers", label: "Developers", icon: Shield },
        { href: "/admin/messages", label: "All Messages", icon: MessageSquareText },
        { href: "/admin/packages", label: "Packages", icon: Crown },
        { href: "/admin/users", label: "Users", icon: Users },
        { href: "/admin/enquiries", label: "Enquiries", icon: Mail },
    ],
    seller: [
        { href: "/dashboard", label: "Overview", icon: LayoutDashboard, exact: true },
        { href: "/dashboard/properties", label: "My Properties", icon: Building2 },
        { href: "/dashboard/projects", label: "My Projects", icon: FolderKanban },
        { href: "/dashboard/messages", label: "Messages", icon: MessageSquareText },
        { href: "/dashboard/billing", label: "Package & Billing", icon: Crown },
        { href: "/dashboard/profile", label: "Profile", icon: User },
    ],
    buyer: [
        { href: "/buyer", label: "Saved Favourites", icon: Heart, exact: true },
        { href: "/buyer/messages", label: "My Messages", icon: MessageSquareText },
    ],
};

export function BackendShell({
    portal,
    profile,
    title,
    children,
}: {
    portal: PortalKind;
    profile: ProfileRow;
    title?: string;
    children: ReactNode;
}) {
    const pathname = usePathname();
    const router = useRouter();
    const { signOut } = useAuth();

    const [collapsed, setCollapsed] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);
    const [profileOpen, setProfileOpen] = useState(false);
    const [notifOpen, setNotifOpen] = useState(false);
    const [notifications, setNotifications] = useState<NotificationItem[]>([]);
    const [searchQuery, setSearchQuery] = useState("");
    const [searchOpen, setSearchOpen] = useState(false);
    const [searchResults, setSearchResults] = useState<SearchResults | null>(null);
    const [searching, setSearching] = useState(false);

    const searchWrapRef = useRef<HTMLDivElement>(null);

    function toggleCollapse() {
        setCollapsed((prev) => {
            const next = !prev;
            try {
                localStorage.setItem("safiz_sidebar_collapsed", next ? "1" : "0");
            } catch {
                // ignore
            }
            return next;
        });
    }

    // Debounced global search
    useEffect(() => {
        const q = searchQuery.trim();
        if (q.length < 2) {
            return;
        }
        const timer = setTimeout(() => {
            setSearching(true);
            fetch(`/api/search?q=${encodeURIComponent(q)}`)
                .then((r) => (r.ok ? r.json() : null))
                .then((data) => {
                    if (data) setSearchResults(data as SearchResults);
                })
                .finally(() => setSearching(false));
        }, 250);
        return () => clearTimeout(timer);
    }, [searchQuery]);

    // Close popovers on outside click
    useEffect(() => {
        const onClick = (e: MouseEvent) => {
            if (searchWrapRef.current && !searchWrapRef.current.contains(e.target as Node)) {
                setSearchOpen(false);
            }
        };
        document.addEventListener("mousedown", onClick);
        return () => document.removeEventListener("mousedown", onClick);
    }, []);

    // Realtime Notifications via Supabase Realtime
    useEffect(() => {
        if (!isSupabaseConfigured()) return;
        const supabase = createClient();

        // Seed recent notifications
        Promise.all([
            supabase
                .from("messages")
                .select("id, body, created_at, conversation_id")
                .order("created_at", { ascending: false })
                .limit(4),
            portal === "admin"
                ? supabase
                      .from("property_inquiries")
                      .select("id, name, type, created_at")
                      .order("created_at", { ascending: false })
                      .limit(3)
                : Promise.resolve({ data: [] }),
        ]).then(([msgsRes, inqRes]) => {
            const items: NotificationItem[] = [];
            for (const m of msgsRes.data ?? []) {
                items.push({
                    id: `msg-${m.id}`,
                    title: "New message",
                    subtitle: (m.body as string).slice(0, 60),
                    href:
                        portal === "admin"
                            ? "/admin/messages"
                            : portal === "buyer"
                              ? "/buyer/messages"
                              : "/dashboard/messages",
                    time: m.created_at as string,
                    unread: false,
                });
            }
            for (const q of inqRes.data ?? []) {
                items.push({
                    id: `inq-${q.id}`,
                    title: `New ${q.type || "enquiry"}`,
                    subtitle: (q.name as string) || "Visitor inquiry",
                    href: "/admin/enquiries",
                    time: q.created_at as string,
                    unread: false,
                });
            }
            items.sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime());
            setNotifications(items.slice(0, 8));
        });

        const channel = supabase
            .channel(`safiz-notif-${portal}-${profile.id}`)
            .on(
                "postgres_changes",
                { event: "INSERT", schema: "public", table: "messages" },
                (payload) => {
                    const row = payload.new as { id: string; body?: string; sender_id?: string; created_at?: string };
                    if (row.sender_id === profile.id) return;
                    setNotifications((prev) => [
                        {
                            id: `msg-${row.id}`,
                            title: "New live message",
                            subtitle: (row.body || "You received a new message").slice(0, 65),
                            href:
                                portal === "admin"
                                    ? "/admin/messages"
                                    : portal === "buyer"
                                      ? "/buyer/messages"
                                      : "/dashboard/messages",
                            time: row.created_at || new Date().toISOString(),
                            unread: true,
                        },
                        ...prev.slice(0, 9),
                    ]);
                },
            );

        if (portal === "admin") {
            channel
                .on(
                    "postgres_changes",
                    { event: "INSERT", schema: "public", table: "property_inquiries" },
                    (payload) => {
                        const row = payload.new as { id: string; name?: string; type?: string; created_at?: string };
                        setNotifications((prev) => [
                            {
                                id: `inq-${row.id}`,
                                title: `New ${row.type || "enquiry"}`,
                                subtitle: row.name || "Website visitor",
                                href: "/admin/enquiries",
                                time: row.created_at || new Date().toISOString(),
                                unread: true,
                            },
                            ...prev.slice(0, 9),
                        ]);
                    },
                )
                .on(
                    "postgres_changes",
                    { event: "INSERT", schema: "public", table: "subscriptions" },
                    (payload) => {
                        const row = payload.new as { id: string; package_id?: string; status?: string; created_at?: string };
                        if (row.status !== "pending_payment") return;
                        setNotifications((prev) => [
                            {
                                id: `sub-${row.id}`,
                                title: "Package upgrade request",
                                subtitle: `${(row.package_id || "plan").toUpperCase()} awaiting approval`,
                                href: "/admin/packages",
                                time: row.created_at || new Date().toISOString(),
                                unread: true,
                            },
                            ...prev.slice(0, 9),
                        ]);
                    },
                );
        }

        channel.subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
    }, [portal, profile.id]);

    const unreadCount = notifications.filter((n) => n.unread).length;
    const navItems = NAV_CONFIG[portal];

    const initials = (profile.full_name || profile.email || "U")
        .split(" ")
        .map((p) => p[0])
        .join("")
        .slice(0, 2)
        .toUpperCase();

    const portalLabel =
        portal === "admin"
            ? "Admin Portal"
            : portal === "seller"
              ? "Seller Dashboard"
              : "Buyer Portal";

    async function handleLogout() {
        await signOut();
        router.push("/auth");
        router.refresh();
    }

    const sidebarWidth = collapsed ? "lg:w-[76px]" : "lg:w-[252px]";
    const contentOffset = collapsed ? "lg:pl-[76px]" : "lg:pl-[252px]";

    return (
        <div className="min-h-dvh bg-[#f4f1ea] text-[#061827]">
            {/* Mobile Backdrop */}
            {mobileOpen && (
                <div
                    className="fixed inset-0 z-40 bg-[#061827]/60 backdrop-blur-xs lg:hidden"
                    onClick={() => setMobileOpen(false)}
                />
            )}

            {/* Left Collapsible Sidebar */}
            <aside
                className={`fixed inset-y-0 left-0 z-50 flex flex-col bg-[#061827] text-[#f8f6f1] transition-all duration-200 ${sidebarWidth} ${
                    mobileOpen ? "w-[252px] translate-x-0" : "-translate-x-full lg:translate-x-0"
                }`}
            >
                {/* Logo Header */}
                <div className="flex h-16 shrink-0 items-center justify-between border-b border-white/10 px-4">
                    <Link
                        href={portal === "admin" ? "/admin" : portal === "buyer" ? "/buyer" : "/dashboard"}
                        className="flex min-w-0 items-center gap-2.5"
                    >
                        {collapsed ? (
                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#c3a77a] text-sm font-extrabold text-[#061827]">
                                S
                            </span>
                        ) : (
                            <div className="scale-[0.82] origin-left">
                                <BrandLogo variant="reverse" />
                            </div>
                        )}
                    </Link>
                    <button
                        type="button"
                        onClick={() => setMobileOpen(false)}
                        className="rounded-lg p-1.5 text-white/70 hover:bg-white/10 lg:hidden"
                        aria-label="Close sidebar"
                    >
                        <X size={18} />
                    </button>
                </div>

                {/* Portal Badge */}
                {!collapsed && (
                    <div className="mx-3 mt-4 rounded-xl border border-[#c3a77a]/25 bg-white/5 px-3 py-2">
                        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#d8c09a]">
                            {portalLabel}
                        </p>
                    </div>
                )}

                {/* Navigation Links */}
                <nav className="mt-4 flex-1 space-y-1 overflow-y-auto px-3 pb-4">
                    {navItems.map(({ href, label, icon: Icon, exact }) => {
                        const active = exact ? pathname === href : pathname.startsWith(href);
                        return (
                            <Link
                                key={href}
                                href={href}
                                onClick={() => setMobileOpen(false)}
                                title={collapsed ? label : undefined}
                                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                                    active
                                        ? "bg-[#c3a77a] font-semibold text-[#061827] shadow-sm"
                                        : "text-white/75 hover:bg-white/10 hover:text-white"
                                } ${collapsed ? "justify-center px-2" : ""}`}
                            >
                                <Icon size={18} className="shrink-0" />
                                {!collapsed && <span className="truncate">{label}</span>}
                            </Link>
                        );
                    })}

                    {/* Quick Portal Switcher */}
                    <div className="my-4 border-t border-white/10 pt-4">
                        {!collapsed && (
                            <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-widest text-white/40">
                                Switch
                            </p>
                        )}
                        {portal !== "seller" && (
                            <Link
                                href="/dashboard"
                                title={collapsed ? "Seller Dashboard" : undefined}
                                className={`flex items-center gap-3 rounded-xl px-3 py-2 text-xs font-medium text-white/70 hover:bg-white/10 hover:text-white ${
                                    collapsed ? "justify-center px-2" : ""
                                }`}
                            >
                                <LayoutDashboard size={16} className="shrink-0" />
                                {!collapsed && <span>Seller Dashboard</span>}
                            </Link>
                        )}
                        {portal !== "buyer" && (
                            <Link
                                href="/buyer"
                                title={collapsed ? "Buyer Portal" : undefined}
                                className={`flex items-center gap-3 rounded-xl px-3 py-2 text-xs font-medium text-white/70 hover:bg-white/10 hover:text-white ${
                                    collapsed ? "justify-center px-2" : ""
                                }`}
                            >
                                <Heart size={16} className="shrink-0" />
                                {!collapsed && <span>Buyer Portal</span>}
                            </Link>
                        )}
                        {profile.role === "admin" && portal !== "admin" && (
                            <Link
                                href="/admin"
                                title={collapsed ? "Admin Portal" : undefined}
                                className={`flex items-center gap-3 rounded-xl px-3 py-2 text-xs font-medium text-[#d8c09a] hover:bg-white/10 ${
                                    collapsed ? "justify-center px-2" : ""
                                }`}
                            >
                                <Shield size={16} className="shrink-0" />
                                {!collapsed && <span>Admin Portal</span>}
                            </Link>
                        )}
                        <Link
                            href="/"
                            target="_blank"
                            title={collapsed ? "View Live Site" : undefined}
                            className={`flex items-center gap-3 rounded-xl px-3 py-2 text-xs font-medium text-white/70 hover:bg-white/10 hover:text-white ${
                                collapsed ? "justify-center px-2" : ""
                            }`}
                        >
                            <ExternalLink size={16} className="shrink-0" />
                            {!collapsed && <span>View Live Site</span>}
                        </Link>
                    </div>
                </nav>

                {/* Sidebar Footer: Collapse Toggle & Logout */}
                <div className="shrink-0 space-y-1 border-t border-white/10 p-3">
                    <button
                        type="button"
                        onClick={toggleCollapse}
                        className={`hidden w-full items-center gap-3 rounded-xl px-3 py-2 text-xs font-medium text-white/70 hover:bg-white/10 hover:text-white lg:flex ${
                            collapsed ? "justify-center px-2" : ""
                        }`}
                        title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                    >
                        {collapsed ? <PanelLeftOpen size={17} /> : <PanelLeftClose size={17} />}
                        {!collapsed && <span>Collapse Menu</span>}
                    </button>
                    <button
                        type="button"
                        onClick={handleLogout}
                        className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-xs font-semibold text-red-300 hover:bg-red-500/15 hover:text-red-200 ${
                            collapsed ? "justify-center px-2" : ""
                        }`}
                        title={collapsed ? "Logout" : undefined}
                    >
                        <LogOut size={16} className="shrink-0" />
                        {!collapsed && <span>Logout</span>}
                    </button>
                </div>
            </aside>

            {/* Right Main Column */}
            <div className={`flex min-h-dvh flex-col transition-all duration-200 ${contentOffset}`}>
                {/* Sticky Top Bar */}
                <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-[#061827]/10 bg-white/95 px-4 backdrop-blur sm:px-6">
                    <div className="flex min-w-0 items-center gap-3">
                        <button
                            type="button"
                            onClick={() => setMobileOpen(true)}
                            className="rounded-lg border border-[#061827]/15 p-2 text-[#061827] hover:bg-[#f4f1ea] lg:hidden"
                            aria-label="Open menu"
                        >
                            <Menu size={18} />
                        </button>
                        <button
                            type="button"
                            onClick={toggleCollapse}
                            className="hidden rounded-lg border border-[#061827]/12 p-1.5 text-[#68727a] hover:bg-[#f4f1ea] hover:text-[#061827] lg:inline-flex"
                            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                        >
                            {collapsed ? <PanelLeftOpen size={17} /> : <PanelLeftClose size={17} />}
                        </button>
                        {title && (
                            <h1 className="truncate text-base font-semibold text-[#061827] sm:text-lg">
                                {title}
                            </h1>
                        )}
                    </div>

                    {/* Right Side: Global Search, Realtime Notifications, Profile */}
                    <div className="flex items-center gap-2 sm:gap-3">
                        {/* Search */}
                        <div ref={searchWrapRef} className="relative hidden md:block">
                            <Search
                                size={15}
                                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#68727a]"
                            />
                            <input
                                type="search"
                                value={searchQuery}
                                onFocus={() => setSearchOpen(true)}
                                onChange={(e) => {
                                    const val = e.target.value;
                                    setSearchQuery(val);
                                    if (val.trim().length < 2) setSearchResults(null);
                                    setSearchOpen(true);
                                }}
                                placeholder="Search properties, projects, users..."
                                className="w-56 rounded-xl border border-[#061827]/15 bg-[#f8f6f1] py-2 pl-9 pr-3 text-xs text-[#061827] outline-none transition focus:w-72 focus:border-[#c3a77a] focus:bg-white lg:w-64"
                            />
                            {searchOpen && searchQuery.trim().length >= 2 && (
                                <div className="absolute right-0 top-[calc(100%+8px)] z-50 w-80 overflow-hidden rounded-xl border border-[#061827]/12 bg-white shadow-2xl">
                                    {searching ? (
                                        <p className="p-4 text-xs text-[#68727a]">Searching...</p>
                                    ) : !searchResults ||
                                      (searchResults.properties.length === 0 &&
                                          searchResults.projects.length === 0 &&
                                          searchResults.users.length === 0) ? (
                                        <p className="p-4 text-xs text-[#68727a]">
                                            No results found for &quot;{searchQuery}&quot;.
                                        </p>
                                    ) : (
                                        <div className="max-h-96 divide-y divide-[#061827]/8 overflow-y-auto text-xs">
                                            {searchResults.projects.length > 0 && (
                                                <div className="p-2">
                                                    <p className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-[#8b7654]">
                                                        Projects
                                                    </p>
                                                    {searchResults.projects.map((p) => (
                                                        <Link
                                                            key={p.id}
                                                            href={
                                                                portal === "admin"
                                                                    ? `/admin/projects/${p.id}`
                                                                    : `/projects/${p.slug}`
                                                            }
                                                            onClick={() => setSearchOpen(false)}
                                                            className="block rounded-lg px-2.5 py-2 hover:bg-[#f8f6f1]"
                                                        >
                                                            <strong className="block text-[#061827]">
                                                                {p.name}
                                                            </strong>
                                                            <span className="text-[#68727a]">
                                                                {p.area}, {p.city}
                                                            </span>
                                                        </Link>
                                                    ))}
                                                </div>
                                            )}
                                            {searchResults.properties.length > 0 && (
                                                <div className="p-2">
                                                    <p className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-[#8b7654]">
                                                        Properties
                                                    </p>
                                                    {searchResults.properties.map((p) => (
                                                        <Link
                                                            key={p.id}
                                                            href={
                                                                portal === "admin"
                                                                    ? `/admin/properties/${p.id}`
                                                                    : `/properties/${p.slug}`
                                                            }
                                                            onClick={() => setSearchOpen(false)}
                                                            className="block rounded-lg px-2.5 py-2 hover:bg-[#f8f6f1]"
                                                        >
                                                            <strong className="block truncate text-[#061827]">
                                                                {p.title || p.unit_number}
                                                            </strong>
                                                            <span className="text-[#68727a]">
                                                                {p.area}, {p.city}
                                                            </span>
                                                        </Link>
                                                    ))}
                                                </div>
                                            )}
                                            {searchResults.users.length > 0 && (
                                                <div className="p-2">
                                                    <p className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-[#8b7654]">
                                                        Users
                                                    </p>
                                                    {searchResults.users.map((u) => (
                                                        <Link
                                                            key={u.id}
                                                            href="/admin/users"
                                                            onClick={() => setSearchOpen(false)}
                                                            className="block rounded-lg px-2.5 py-2 hover:bg-[#f8f6f1]"
                                                        >
                                                            <strong className="block text-[#061827]">
                                                                {u.full_name}
                                                            </strong>
                                                            <span className="text-[#68727a]">
                                                                {u.email} · {u.role}
                                                            </span>
                                                        </Link>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>

                        {/* Realtime Notifications Bell */}
                        <div className="relative">
                            <button
                                type="button"
                                onClick={() => {
                                    setNotifOpen((v) => !v);
                                    setProfileOpen(false);
                                    setNotifications((prev) =>
                                        prev.map((n) => ({ ...n, unread: false })),
                                    );
                                }}
                                className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-[#061827]/12 bg-[#f8f6f1] text-[#061827] transition hover:border-[#c3a77a]"
                                aria-label="Notifications"
                            >
                                <Bell size={17} />
                                {unreadCount > 0 && (
                                    <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">
                                        {unreadCount}
                                    </span>
                                )}
                            </button>

                            {notifOpen && (
                                <div
                                    className="absolute right-0 top-[calc(100%+8px)] z-50 w-80 overflow-hidden rounded-xl border border-[#061827]/12 bg-white shadow-2xl"
                                    onMouseLeave={() => setNotifOpen(false)}
                                >
                                    <div className="flex items-center justify-between border-b border-[#061827]/10 px-4 py-3">
                                        <span className="text-xs font-bold text-[#061827]">
                                            Notifications
                                        </span>
                                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                                            Live
                                        </span>
                                    </div>
                                    <div className="max-h-80 divide-y divide-[#061827]/8 overflow-y-auto">
                                        {notifications.length === 0 ? (
                                            <p className="p-5 text-center text-xs text-[#68727a]">
                                                No notifications yet.
                                            </p>
                                        ) : (
                                            notifications.map((n) => (
                                                <Link
                                                    key={n.id}
                                                    href={n.href}
                                                    onClick={() => setNotifOpen(false)}
                                                    className="block px-4 py-3 hover:bg-[#f8f6f1]"
                                                >
                                                    <p className="text-xs font-semibold text-[#061827]">
                                                        {n.title}
                                                    </p>
                                                    <p className="mt-0.5 truncate text-[11px] text-[#68727a]">
                                                        {n.subtitle}
                                                    </p>
                                                    <p className="mt-1 text-[10px] text-[#91a0aa]">
                                                        {new Date(n.time).toLocaleString("en-PK", {
                                                            dateStyle: "short",
                                                            timeStyle: "short",
                                                        })}
                                                    </p>
                                                </Link>
                                            ))
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Profile Dropdown */}
                        <div className="relative">
                            <button
                                type="button"
                                onClick={() => {
                                    setProfileOpen((v) => !v);
                                    setNotifOpen(false);
                                }}
                                className="flex items-center gap-2 rounded-xl border border-[#061827]/12 bg-[#f8f6f1] py-1.5 pl-2 pr-2.5 text-left transition hover:border-[#c3a77a]"
                            >
                                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#061827] text-xs font-bold text-[#d8c09a]">
                                    {initials}
                                </span>
                                <span className="hidden sm:block">
                                    <span className="block max-w-[110px] truncate text-xs font-semibold text-[#061827]">
                                        {profile.full_name}
                                    </span>
                                    <span className="block text-[10px] capitalize text-[#68727a]">
                                        {profile.role}
                                    </span>
                                </span>
                                <ChevronDown size={14} className="text-[#68727a]" />
                            </button>

                            {profileOpen && (
                                <div
                                    className="absolute right-0 top-[calc(100%+8px)] z-50 w-56 overflow-hidden rounded-xl border border-[#061827]/12 bg-white py-1.5 shadow-xl"
                                    onMouseLeave={() => setProfileOpen(false)}
                                >
                                    <div className="border-b border-[#061827]/10 px-4 py-2.5">
                                        <p className="truncate text-xs font-bold text-[#061827]">
                                            {profile.full_name}
                                        </p>
                                        <p className="truncate text-[11px] text-[#68727a]">
                                            {profile.email}
                                        </p>
                                    </div>
                                    <Link
                                        href="/dashboard/profile"
                                        onClick={() => setProfileOpen(false)}
                                        className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-[#061827] hover:bg-[#f8f6f1]"
                                    >
                                        <User size={14} className="text-[#8b7654]" />
                                        My Profile
                                    </Link>
                                    <Link
                                        href="/dashboard"
                                        onClick={() => setProfileOpen(false)}
                                        className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-[#061827] hover:bg-[#f8f6f1]"
                                    >
                                        <LayoutDashboard size={14} className="text-[#8b7654]" />
                                        Seller Dashboard
                                    </Link>
                                    <Link
                                        href="/buyer"
                                        onClick={() => setProfileOpen(false)}
                                        className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-[#061827] hover:bg-[#f8f6f1]"
                                    >
                                        <Heart size={14} className="text-[#8b7654]" />
                                        Buyer Portal
                                    </Link>
                                    {profile.role === "admin" && (
                                        <Link
                                            href="/admin"
                                            onClick={() => setProfileOpen(false)}
                                            className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-[#061827] hover:bg-[#f8f6f1]"
                                        >
                                            <Shield size={14} className="text-[#c3a77a]" />
                                            Admin Portal
                                        </Link>
                                    )}
                                    <button
                                        type="button"
                                        onClick={handleLogout}
                                        className="flex w-full items-center gap-2.5 border-t border-[#061827]/10 px-4 py-2 text-left text-xs font-semibold text-red-600 hover:bg-red-50"
                                    >
                                        <LogOut size={14} />
                                        Logout
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </header>

                {/* Page Content */}
                <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
            </div>
        </div>
    );
}
