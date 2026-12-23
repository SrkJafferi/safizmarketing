"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Eye, EyeOff, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export function ResetPasswordForm() {
    const router = useRouter();
    const [password, setPassword] = useState("");
    const [confirm, setConfirm] = useState("");
    const [show, setShow] = useState(false);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [done, setDone] = useState(false);

    async function handleSubmit(e: FormEvent) {
        e.preventDefault();
        setError(null);
        if (password.length < 6) {
            setError("Password must be at least 6 characters.");
            return;
        }
        if (password !== confirm) {
            setError("Passwords do not match.");
            return;
        }
        setBusy(true);
        try {
            const supabase = createClient();
            const { error: updateErr } = await supabase.auth.updateUser({ password });
            if (updateErr) {
                setError(updateErr.message);
                return;
            }
            setDone(true);
            setTimeout(() => {
                router.push("/dashboard");
                router.refresh();
            }, 1500);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Could not reset password.");
        } finally {
            setBusy(false);
        }
    }

    if (done) {
        return (
            <div className="py-6 text-center">
                <CheckCircle2 size={48} className="mx-auto text-emerald-600" />
                <h2 className="mt-3 text-xl font-semibold text-[#061827]">
                    Password Updated!
                </h2>
                <p className="mt-1 text-sm text-[#68727a]">
                    Redirecting you to your dashboard...
                </p>
            </div>
        );
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#68727a]">
                    New Password *
                </label>
                <div className="relative">
                    <input
                        required
                        minLength={6}
                        type={show ? "text" : "password"}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Minimum 6 characters"
                        className="w-full rounded-lg border border-[#061827]/20 px-3.5 py-2.5 pr-10 text-sm outline-none focus:border-[#c3a77a]"
                    />
                    <button
                        type="button"
                        onClick={() => setShow((v) => !v)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#68727a]"
                    >
                        {show ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                </div>
            </div>
            <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#68727a]">
                    Confirm New Password *
                </label>
                <input
                    required
                    minLength={6}
                    type={show ? "text" : "password"}
                    value={confirm}
                    onChange={(e) => setConfirm(e.target.value)}
                    placeholder="Re-enter your password"
                    className="w-full rounded-lg border border-[#061827]/20 px-3.5 py-2.5 text-sm outline-none focus:border-[#c3a77a]"
                />
            </div>
            {error && (
                <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                    {error}
                </p>
            )}
            <button
                type="submit"
                disabled={busy}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#c3a77a] px-5 py-3 text-sm font-bold text-[#061827] hover:bg-[#d8c09a] disabled:opacity-60"
            >
                {busy && <Loader2 size={16} className="animate-spin" />}
                Save New Password
            </button>
        </form>
    );
}
