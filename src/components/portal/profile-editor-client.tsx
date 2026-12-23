"use client";

import { useState, type FormEvent } from "react";
import { Loader2, Save } from "lucide-react";
import type { ProfileRow } from "@/types/database";

export function ProfileEditorClient({ initialProfile }: { initialProfile: ProfileRow }) {
    const [profile, setProfile] = useState(initialProfile);
    const [saving, setSaving] = useState(false);
    const [msg, setMsg] = useState<string | null>(null);

    async function handleSave(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setSaving(true);
        setMsg(null);
        const fd = new FormData(e.currentTarget);
        const res = await fetch("/api/profile", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                full_name: fd.get("full_name"),
                phone: fd.get("phone"),
                company_name: fd.get("company_name"),
                bio: fd.get("bio"),
            }),
        });
        const json = await res.json();
        setSaving(false);
        if (res.ok && json.profile) {
            setProfile(json.profile as ProfileRow);
            setMsg("Profile updated successfully!");
        }
    }

    return (
        <form
            onSubmit={handleSave}
            className="max-w-2xl space-y-5 rounded-2xl border border-[#061827]/10 bg-white p-6"
        >
            <div className="grid gap-4 sm:grid-cols-2">
                <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#68727a]">
                        Full Name
                    </label>
                    <input
                        name="full_name"
                        defaultValue={profile.full_name}
                        className="w-full rounded-xl border border-[#061827]/20 px-3.5 py-2.5 text-sm"
                    />
                </div>
                <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#68727a]">
                        Phone / WhatsApp
                    </label>
                    <input
                        name="phone"
                        defaultValue={profile.phone || ""}
                        className="w-full rounded-xl border border-[#061827]/20 px-3.5 py-2.5 text-sm"
                    />
                </div>
                <div className="sm:col-span-2">
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#68727a]">
                        Email Address (Read-only)
                    </label>
                    <input
                        disabled
                        value={profile.email}
                        className="w-full rounded-xl border border-[#061827]/10 bg-[#f8f6f1] px-3.5 py-2.5 text-sm text-[#68727a]"
                    />
                </div>
                <div className="sm:col-span-2">
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#68727a]">
                        Company / Developer Name
                    </label>
                    <input
                        name="company_name"
                        defaultValue={profile.company_name || ""}
                        className="w-full rounded-xl border border-[#061827]/20 px-3.5 py-2.5 text-sm"
                    />
                </div>
                <div className="sm:col-span-2">
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#68727a]">
                        Bio
                    </label>
                    <textarea
                        name="bio"
                        rows={4}
                        defaultValue={profile.bio || ""}
                        className="w-full rounded-xl border border-[#061827]/20 px-3.5 py-2.5 text-sm"
                    />
                </div>
            </div>
            {msg && <p className="text-sm font-semibold text-emerald-700">{msg}</p>}
            <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl bg-[#c3a77a] px-5 py-2.5 text-sm font-bold text-[#061827]"
            >
                {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
                Save Profile
            </button>
        </form>
    );
}
