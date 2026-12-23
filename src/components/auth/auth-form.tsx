"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Building2, Eye, EyeOff, Loader2, UserCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export function AuthForm({
    initialMode = "login",
    defaultRole = "seller",
    redirectTo = "/dashboard",
    onSuccess,
    compact = false,
}: {
    initialMode?: "login" | "signup";
    defaultRole?: "buyer" | "seller";
    redirectTo?: string;
    onSuccess?: () => void;
    compact?: boolean;
}) {
    const router = useRouter();
    const [mode, setMode] = useState<"login" | "signup" | "forgot">(initialMode);
    const [role, setRole] = useState<"buyer" | "seller">(defaultRole);
    const [fullName, setFullName] = useState("");
    const [phone, setPhone] = useState("");
    const [companyName, setCompanyName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [message, setMessage] = useState<string | null>(null);

    async function handleSubmit(e: FormEvent) {
        e.preventDefault();
        setError(null);
        setMessage(null);
        setBusy(true);

        try {
            const supabase = createClient();

            if (mode === "forgot") {
                const { error: resetError } = await supabase.auth.resetPasswordForEmail(
                    email.trim(),
                    {
                        redirectTo: `${window.location.origin}/auth/callback?next=/auth/reset-password`,
                    },
                );
                if (resetError) {
                    setError(resetError.message);
                    return;
                }
                setMessage(
                    "Password reset link sent! Please check your email inbox to set a new password.",
                );
                return;
            }

            if (mode === "login") {
                const { error: signInError } = await supabase.auth.signInWithPassword({
                    email: email.trim(),
                    password,
                });
                if (signInError) {
                    setError(signInError.message);
                    return;
                }
                setMessage("Login successful! Redirecting...");
                if (onSuccess) {
                    onSuccess();
                } else {
                    const safeTarget = redirectTo.startsWith("/") ? redirectTo : "/dashboard";
                    router.push(safeTarget);
                    router.refresh();
                }
            } else {
                const { data, error: signUpError } = await supabase.auth.signUp({
                    email: email.trim(),
                    password,
                    options: {
                        emailRedirectTo: `${window.location.origin}/auth/callback?next=${role === "seller" ? "/dashboard" : "/buyer"}`,
                        data: {
                            full_name: fullName.trim(),
                            phone: phone.trim(),
                            role,
                            company_name: role === "seller" ? companyName.trim() : "",
                        },
                    },
                });

                if (signUpError) {
                    setError(signUpError.message);
                    return;
                }

                // Trigger welcome email in background (best effort)
                fetch("/api/auth/welcome", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        email: email.trim(),
                        name: fullName.trim(),
                        role,
                    }),
                }).catch(() => {});

                if (data.session) {
                    setMessage("Account created! Welcome to SAFIZ MARKETING.");
                    if (onSuccess) {
                        onSuccess();
                    } else {
                        const safeTarget = redirectTo.startsWith("/")
                            ? redirectTo
                            : role === "seller"
                              ? "/dashboard"
                              : "/buyer";
                        router.push(safeTarget);
                        router.refresh();
                    }
                } else {
                    setMessage(
                        "Account created! Please check your email inbox and click the confirmation link before logging in.",
                    );
                    setMode("login");
                }
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : "Something went wrong.");
        } finally {
            setBusy(false);
        }
    }

    return (
        <div className={compact ? "" : "w-full"}>
            <div className="mb-6 flex rounded-xl border border-[#061827]/15 bg-[#f4f1ea] p-1">
                <button
                    type="button"
                    onClick={() => {
                        setMode("login");
                        setError(null);
                    }}
                    className={`flex-1 rounded-lg py-2.5 text-sm font-semibold transition ${
                        mode === "login"
                            ? "bg-[#061827] text-[#f8f6f1] shadow-sm"
                            : "text-[#061827]/70 hover:text-[#061827]"
                    }`}
                >
                    Login
                </button>
                <button
                    type="button"
                    onClick={() => {
                        setMode("signup");
                        setError(null);
                    }}
                    className={`flex-1 rounded-lg py-2.5 text-sm font-semibold transition ${
                        mode === "signup"
                            ? "bg-[#061827] text-[#f8f6f1] shadow-sm"
                            : "text-[#061827]/70 hover:text-[#061827]"
                    }`}
                >
                    Create Account
                </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
                {mode === "signup" && (
                    <>
                        <div>
                            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#68727a]">
                                Account Type
                            </label>
                            <div className="grid grid-cols-2 gap-3">
                                <button
                                    type="button"
                                    onClick={() => setRole("seller")}
                                    className={`flex items-center gap-2.5 rounded-xl border p-3 text-left text-sm transition ${
                                        role === "seller"
                                            ? "border-[#c3a77a] bg-[#061827] text-[#f8f6f1]"
                                            : "border-[#061827]/15 bg-white text-[#061827] hover:border-[#c3a77a]"
                                    }`}
                                >
                                    <Building2 size={18} className="shrink-0 text-[#c3a77a]" />
                                    <span>
                                        <strong className="block font-semibold">Seller / Owner</strong>
                                        <span className="text-[11px] opacity-75">List & sell</span>
                                    </span>
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setRole("buyer")}
                                    className={`flex items-center gap-2.5 rounded-xl border p-3 text-left text-sm transition ${
                                        role === "buyer"
                                            ? "border-[#c3a77a] bg-[#061827] text-[#f8f6f1]"
                                            : "border-[#061827]/15 bg-white text-[#061827] hover:border-[#c3a77a]"
                                    }`}
                                >
                                    <UserCheck size={18} className="shrink-0 text-[#c3a77a]" />
                                    <span>
                                        <strong className="block font-semibold">Buyer / Renter</strong>
                                        <span className="text-[11px] opacity-75">Save & message</span>
                                    </span>
                                </button>
                            </div>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div>
                                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#68727a]">
                                    Full Name *
                                </label>
                                <input
                                    required
                                    type="text"
                                    value={fullName}
                                    onChange={(e) => setFullName(e.target.value)}
                                    placeholder="e.g. Ali Ahmed"
                                    className="w-full rounded-lg border border-[#061827]/20 bg-white px-3.5 py-2.5 text-sm text-[#061827] outline-none focus:border-[#c3a77a]"
                                />
                            </div>
                            <div>
                                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#68727a]">
                                    Phone / WhatsApp
                                </label>
                                <input
                                    type="tel"
                                    value={phone}
                                    onChange={(e) => setPhone(e.target.value)}
                                    placeholder="+92 300 1234567"
                                    className="w-full rounded-lg border border-[#061827]/20 bg-white px-3.5 py-2.5 text-sm text-[#061827] outline-none focus:border-[#c3a77a]"
                                />
                            </div>
                        </div>

                        {role === "seller" && (
                            <div>
                                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#68727a]">
                                    Agency / Developer Name (Optional)
                                </label>
                                <input
                                    type="text"
                                    value={companyName}
                                    onChange={(e) => setCompanyName(e.target.value)}
                                    placeholder="e.g. Rahat Associates"
                                    className="w-full rounded-lg border border-[#061827]/20 bg-white px-3.5 py-2.5 text-sm text-[#061827] outline-none focus:border-[#c3a77a]"
                                />
                            </div>
                        )}
                    </>
                )}

                <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#68727a]">
                        Email Address *
                    </label>
                    <input
                        required
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full rounded-lg border border-[#061827]/20 bg-white px-3.5 py-2.5 text-sm text-[#061827] outline-none focus:border-[#c3a77a]"
                    />
                </div>

                {mode !== "forgot" && (
                    <div>
                        <div className="mb-1.5 flex items-center justify-between">
                            <label className="block text-xs font-semibold uppercase tracking-wider text-[#68727a]">
                                Password *
                            </label>
                            {mode === "login" && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setMode("forgot");
                                        setError(null);
                                        setMessage(null);
                                    }}
                                    className="text-xs font-semibold text-[#8b7654] hover:underline"
                                >
                                    Forgot password?
                                </button>
                            )}
                        </div>
                        <div className="relative">
                            <input
                                required
                                minLength={6}
                                type={showPassword ? "text" : "password"}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Minimum 6 characters"
                                className="w-full rounded-lg border border-[#061827]/20 bg-white px-3.5 py-2.5 pr-10 text-sm text-[#061827] outline-none focus:border-[#c3a77a]"
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword((v) => !v)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#68727a] hover:text-[#061827]"
                                aria-label="Toggle password visibility"
                            >
                                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                            </button>
                        </div>
                    </div>
                )}

                {mode === "forgot" && (
                    <p className="text-xs text-[#68727a]">
                        Enter your registered email address and we will send you a secure password
                        reset link.
                    </p>
                )}

                {error && (
                    <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
                        {error}
                    </div>
                )}

                {message && (
                    <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-800">
                        {message}
                    </div>
                )}

                <button
                    type="submit"
                    disabled={busy}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#c3a77a] px-5 py-3 text-sm font-bold text-[#061827] transition hover:bg-[#d8c09a] disabled:opacity-60"
                >
                    {busy && <Loader2 size={16} className="animate-spin" />}
                    {mode === "forgot"
                        ? "Send Password Reset Link"
                        : mode === "login"
                          ? "Login to SAFIZ MARKETING"
                          : "Create Free Account"}
                </button>
                {mode === "forgot" && (
                    <button
                        type="button"
                        onClick={() => {
                            setMode("login");
                            setError(null);
                            setMessage(null);
                        }}
                        className="w-full text-center text-xs font-semibold text-[#061827]/70 hover:text-[#061827]"
                    >
                        ← Back to Login
                    </button>
                )}
            </form>
        </div>
    );
}
