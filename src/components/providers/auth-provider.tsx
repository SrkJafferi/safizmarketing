"use client";

import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useState,
    type ReactNode,
} from "react";
import type { User } from "@supabase/supabase-js";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import type { ProfileRow } from "@/types/database";
import { SellPropertyModal } from "@/components/marketplace/sell-property-modal";

type AuthContextValue = {
    user: User | null;
    profile: ProfileRow | null;
    loading: boolean;
    favoritePropertyIds: Set<string>;
    favoriteProjectIds: Set<string>;
    sellModalOpen: boolean;
    authModalMode: "login" | "signup";
    openSellModal: (mode?: "login" | "signup") => void;
    closeSellModal: () => void;
    refreshProfile: () => Promise<void>;
    toggleFavorite: (opts: { propertyId?: string; projectId?: string }) => Promise<boolean>;
    signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [profile, setProfile] = useState<ProfileRow | null>(null);
    const [loading, setLoading] = useState(() => isSupabaseConfigured());
    const [favoritePropertyIds, setFavoritePropertyIds] = useState<Set<string>>(new Set());
    const [favoriteProjectIds, setFavoriteProjectIds] = useState<Set<string>>(new Set());
    const [sellModalOpen, setSellModalOpen] = useState(false);
    const [authModalMode, setAuthModalMode] = useState<"login" | "signup">("login");

    const loadUserData = useCallback(async (currentUser: User | null) => {
        if (!currentUser || !isSupabaseConfigured()) {
            setProfile(null);
            setFavoritePropertyIds(new Set());
            setFavoriteProjectIds(new Set());
            return;
        }
        try {
            const supabase = createClient();
            const [profRes, favRes] = await Promise.all([
                supabase.from("profiles").select("*").eq("id", currentUser.id).maybeSingle(),
                supabase
                    .from("favorites")
                    .select("property_id, project_id")
                    .eq("user_id", currentUser.id),
            ]);
            if (profRes.data) {
                setProfile(profRes.data as ProfileRow);
            } else {
                setProfile({
                    id: currentUser.id,
                    email: currentUser.email || "",
                    full_name:
                        (currentUser.user_metadata?.full_name as string) ||
                        currentUser.email?.split("@")[0] ||
                        "Member",
                    phone: (currentUser.user_metadata?.phone as string) || null,
                    role:
                        currentUser.user_metadata?.role === "seller" ? "seller" : "buyer",
                    company_name:
                        (currentUser.user_metadata?.company_name as string) || null,
                    bio: null,
                    avatar_url: null,
                    is_verified: false,
                    created_at: currentUser.created_at,
                    updated_at: currentUser.created_at,
                });
            }
            const propSet = new Set<string>();
            const projSet = new Set<string>();
            for (const row of favRes.data ?? []) {
                if (row.property_id) propSet.add(row.property_id);
                if (row.project_id) projSet.add(row.project_id);
            }
            setFavoritePropertyIds(propSet);
            setFavoriteProjectIds(projSet);
        } catch {
            // Keep UI resilient even if network hiccups
        }
    }, []);

    useEffect(() => {
        if (!isSupabaseConfigured()) {
            return;
        }
        const supabase = createClient();

        supabase.auth.getUser().then(({ data }) => {
            setUser(data.user ?? null);
            loadUserData(data.user ?? null).finally(() => setLoading(false));
        });

        const {
            data: { subscription },
        } = supabase.auth.onAuthStateChange((_event, session) => {
            const nextUser = session?.user ?? null;
            setUser(nextUser);
            loadUserData(nextUser);
        });

        return () => subscription.unsubscribe();
    }, [loadUserData]);

    const refreshProfile = useCallback(async () => {
        if (user) await loadUserData(user);
    }, [user, loadUserData]);

    const openSellModal = useCallback((mode: "login" | "signup" = "login") => {
        setAuthModalMode(mode);
        setSellModalOpen(true);
    }, []);

    const closeSellModal = useCallback(() => {
        setSellModalOpen(false);
    }, []);

    const toggleFavorite = useCallback(
        async (opts: { propertyId?: string; projectId?: string }) => {
            if (!user) {
                openSellModal("login");
                return false;
            }
            const res = await fetch("/api/favorites", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    property_id: opts.propertyId,
                    project_id: opts.projectId,
                }),
            });
            if (!res.ok) return false;
            const json = (await res.json()) as { saved: boolean };
            if (opts.propertyId) {
                setFavoritePropertyIds((prev) => {
                    const next = new Set(prev);
                    if (json.saved) next.add(opts.propertyId!);
                    else next.delete(opts.propertyId!);
                    return next;
                });
            }
            if (opts.projectId) {
                setFavoriteProjectIds((prev) => {
                    const next = new Set(prev);
                    if (json.saved) next.add(opts.projectId!);
                    else next.delete(opts.projectId!);
                    return next;
                });
            }
            return json.saved;
        },
        [user, openSellModal],
    );

    const signOut = useCallback(async () => {
        if (!isSupabaseConfigured()) return;
        const supabase = createClient();
        await supabase.auth.signOut();
        setUser(null);
        setProfile(null);
        setFavoritePropertyIds(new Set());
        setFavoriteProjectIds(new Set());
    }, []);

    const value = useMemo<AuthContextValue>(
        () => ({
            user,
            profile,
            loading,
            favoritePropertyIds,
            favoriteProjectIds,
            sellModalOpen,
            authModalMode,
            openSellModal,
            closeSellModal,
            refreshProfile,
            toggleFavorite,
            signOut,
        }),
        [
            user,
            profile,
            loading,
            favoritePropertyIds,
            favoriteProjectIds,
            sellModalOpen,
            authModalMode,
            openSellModal,
            closeSellModal,
            refreshProfile,
            toggleFavorite,
            signOut,
        ],
    );

    return (
        <AuthContext.Provider value={value}>
            {children}
            <SellPropertyModal />
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx) {
        throw new Error("useAuth must be used inside AuthProvider");
    }
    return ctx;
}
