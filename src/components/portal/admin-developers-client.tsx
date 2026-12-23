"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { Building2, Edit3, ExternalLink, Loader2, PlusCircle, Save, Trash2, X } from "lucide-react";
import { SingleMediaUploader } from "@/components/ui/media-uploader";
import type { DeveloperRow } from "@/types/database";
import type { Media } from "@/types/marketplace";

type EditableDev = {
    id?: string;
    name: string;
    location: string;
    overview: string;
    descriptionText: string;
    logo: Media | null;
    website: string;
    phone: string;
    email: string;
    owner_id: string;
};

export function AdminDevelopersClient({
    adminUserId,
    initialDevelopers,
    users,
}: {
    adminUserId: string;
    initialDevelopers: DeveloperRow[];
    users: { id: string; full_name: string; email: string }[];
}) {
    const [developers, setDevelopers] = useState(initialDevelopers);
    const [editing, setEditing] = useState<EditableDev | null>(null);
    const [saving, setSaving] = useState(false);
    const [msg, setMsg] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);

    function openNew() {
        setError(null);
        setMsg(null);
        setEditing({
            name: "",
            location: "Islamabad, Pakistan",
            overview: "",
            descriptionText: "",
            logo: null,
            website: "",
            phone: "",
            email: "",
            owner_id: "",
        });
    }

    function openEdit(dev: DeveloperRow) {
        setError(null);
        setMsg(null);
        setEditing({
            id: dev.id,
            name: dev.name,
            location: dev.location || "",
            overview: dev.overview || "",
            descriptionText: Array.isArray(dev.description) ? dev.description.join("\n\n") : "",
            logo: dev.logo ?? null,
            website: dev.website || "",
            phone: dev.phone || "",
            email: dev.email || "",
            owner_id: dev.owner_id || "",
        });
    }

    async function handleSave(e: FormEvent) {
        e.preventDefault();
        if (!editing) return;
        setSaving(true);
        setError(null);
        setMsg(null);

        const payload = {
            name: editing.name.trim(),
            location: editing.location.trim(),
            overview: editing.overview.trim(),
            description: editing.descriptionText
                .split(/\n{2,}/)
                .map((p) => p.trim())
                .filter(Boolean),
            logo: editing.logo,
            website: editing.website.trim() || null,
            phone: editing.phone.trim() || null,
            email: editing.email.trim() || null,
            owner_id: editing.owner_id || null,
        };

        const isNew = !editing.id;
        const url = isNew ? "/api/admin/developers" : `/api/admin/developers/${editing.id}`;
        const res = await fetch(url, {
            method: isNew ? "POST" : "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
        });
        const json = await res.json();
        setSaving(false);
        if (!res.ok) {
            setError(json.error || "Could not save developer.");
            return;
        }
        const saved = json.developer as DeveloperRow;
        setDevelopers((prev) =>
            isNew ? [saved, ...prev] : prev.map((d) => (d.id === saved.id ? saved : d)),
        );
        setEditing(null);
        setMsg(isNew ? "Developer created successfully!" : "Developer updated successfully!");
    }

    async function handleDelete(dev: DeveloperRow) {
        if (!confirm(`Delete developer "${dev.name}"?`)) return;
        const res = await fetch(`/api/admin/developers/${dev.id}`, { method: "DELETE" });
        if (res.ok) {
            setDevelopers((prev) => prev.filter((d) => d.id !== dev.id));
            setMsg("Developer deleted.");
        }
    }

    return (
        <div className="space-y-5">
            {msg && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
                    {msg}
                </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-[#68727a]">
                    {developers.length} {developers.length === 1 ? "developer" : "developers"} registered
                </p>
                <button
                    type="button"
                    onClick={openNew}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#c3a77a] px-4 py-2.5 text-xs font-bold text-[#061827] hover:bg-[#d8c09a]"
                >
                    <PlusCircle size={15} /> Add Developer
                </button>
            </div>

            {developers.length === 0 ? (
                <div className="rounded-2xl border border-[#061827]/10 bg-white px-6 py-16 text-center">
                    <Building2 size={40} className="mx-auto text-[#c3a77a]" />
                    <p className="mt-3 text-sm text-[#68727a]">No developers found yet.</p>
                </div>
            ) : (
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {developers.map((dev) => (
                        <article
                            key={dev.id}
                            className="flex flex-col rounded-2xl border border-[#061827]/10 bg-white p-5 shadow-sm"
                        >
                            <div className="flex items-start gap-3.5">
                                {dev.logo?.src ? (
                                    // eslint-disable-next-line @next/next/no-img-element
                                    <img
                                        src={dev.logo.src}
                                        alt={dev.name}
                                        className="h-14 w-14 shrink-0 rounded-xl border border-[#061827]/10 bg-white object-contain p-1"
                                    />
                                ) : (
                                    <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[#061827] text-lg font-bold text-[#d8c09a]">
                                        {dev.name.slice(0, 1).toUpperCase()}
                                    </span>
                                )}
                                <div className="min-w-0 flex-1">
                                    <h3 className="truncate text-base font-semibold text-[#061827]">
                                        {dev.name}
                                    </h3>
                                    <p className="text-xs text-[#68727a]">{dev.location}</p>
                                    {dev.email && (
                                        <p className="mt-0.5 truncate text-[11px] text-[#8b7654]">
                                            {dev.email}
                                        </p>
                                    )}
                                </div>
                            </div>
                            <p className="mt-3 line-clamp-2 flex-1 text-xs leading-relaxed text-[#68727a]">
                                {dev.overview || "No overview added yet."}
                            </p>
                            <div className="mt-4 flex gap-2 border-t border-[#061827]/8 pt-3.5">
                                <button
                                    type="button"
                                    onClick={() => openEdit(dev)}
                                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#061827] px-3 py-2 text-xs font-bold text-white"
                                >
                                    <Edit3 size={13} /> Edit
                                </button>
                                <Link
                                    href={`/developers/${dev.slug}`}
                                    target="_blank"
                                    className="inline-flex items-center justify-center rounded-xl border border-[#061827]/20 px-3 py-2 text-xs font-semibold hover:bg-[#f4f1ea]"
                                    title="View public profile"
                                >
                                    <ExternalLink size={13} />
                                </Link>
                                <button
                                    type="button"
                                    onClick={() => handleDelete(dev)}
                                    className="inline-flex items-center justify-center rounded-xl border border-red-200 px-3 py-2 text-red-600 hover:bg-red-50"
                                    title="Delete developer"
                                >
                                    <Trash2 size={13} />
                                </button>
                            </div>
                        </article>
                    ))}
                </div>
            )}

            {editing && (
                <div
                    className="fixed inset-0 z-[100] flex items-center justify-center bg-[#061827]/75 p-4 backdrop-blur-sm"
                    role="dialog"
                    aria-modal="true"
                    onClick={(e) => {
                        if (e.target === e.currentTarget) setEditing(null);
                    }}
                >
                    <div className="flex max-h-[90dvh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
                        <div className="flex shrink-0 items-center justify-between bg-[#061827] px-6 py-4 text-[#f8f6f1]">
                            <h3 className="text-lg font-semibold">
                                {editing.id ? `Edit Developer: ${editing.name}` : "Add New Developer"}
                            </h3>
                            <button
                                type="button"
                                onClick={() => setEditing(null)}
                                className="rounded-lg p-1.5 text-white/75 hover:bg-white/10"
                            >
                                <X size={18} />
                            </button>
                        </div>
                        <form onSubmit={handleSave} className="space-y-4 overflow-y-auto p-6">
                            <div className="grid gap-4 sm:grid-cols-2">
                                <div>
                                    <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#68727a]">
                                        Developer Name *
                                    </label>
                                    <input
                                        required
                                        value={editing.name}
                                        onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                                        className="w-full rounded-xl border border-[#061827]/20 px-3.5 py-2 text-sm"
                                    />
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#68727a]">
                                        Location
                                    </label>
                                    <input
                                        value={editing.location}
                                        onChange={(e) => setEditing({ ...editing, location: e.target.value })}
                                        className="w-full rounded-xl border border-[#061827]/20 px-3.5 py-2 text-sm"
                                    />
                                </div>
                                <div className="sm:col-span-2">
                                    <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#68727a]">
                                        Short Overview / Tagline
                                    </label>
                                    <input
                                        value={editing.overview}
                                        onChange={(e) => setEditing({ ...editing, overview: e.target.value })}
                                        className="w-full rounded-xl border border-[#061827]/20 px-3.5 py-2 text-sm"
                                    />
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#68727a]">
                                        Contact Email
                                    </label>
                                    <input
                                        type="email"
                                        value={editing.email}
                                        onChange={(e) => setEditing({ ...editing, email: e.target.value })}
                                        className="w-full rounded-xl border border-[#061827]/20 px-3.5 py-2 text-sm"
                                    />
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#68727a]">
                                        Phone
                                    </label>
                                    <input
                                        value={editing.phone}
                                        onChange={(e) => setEditing({ ...editing, phone: e.target.value })}
                                        className="w-full rounded-xl border border-[#061827]/20 px-3.5 py-2 text-sm"
                                    />
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#68727a]">
                                        Website URL
                                    </label>
                                    <input
                                        value={editing.website}
                                        onChange={(e) => setEditing({ ...editing, website: e.target.value })}
                                        placeholder="https://..."
                                        className="w-full rounded-xl border border-[#061827]/20 px-3.5 py-2 text-sm"
                                    />
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#68727a]">
                                        Assigned Owner Account
                                    </label>
                                    <select
                                        value={editing.owner_id}
                                        onChange={(e) => setEditing({ ...editing, owner_id: e.target.value })}
                                        className="w-full rounded-xl border border-[#061827]/20 bg-white px-3.5 py-2 text-sm"
                                    >
                                        <option value="">None (Unassigned)</option>
                                        {users.map((u) => (
                                            <option key={u.id} value={u.id}>
                                                {u.full_name} ({u.email})
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div className="sm:col-span-2">
                                    <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#68727a]">
                                        Description (separate paragraphs with a blank line)
                                    </label>
                                    <textarea
                                        rows={5}
                                        value={editing.descriptionText}
                                        onChange={(e) =>
                                            setEditing({ ...editing, descriptionText: e.target.value })
                                        }
                                        className="w-full resize-y rounded-xl border border-[#061827]/20 px-3.5 py-2.5 text-sm"
                                    />
                                </div>
                                <div className="sm:col-span-2">
                                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#68727a]">
                                        Developer Logo
                                    </label>
                                    <SingleMediaUploader
                                        userId={adminUserId}
                                        folder="developers/logos"
                                        label="Upload Developer Logo"
                                        value={editing.logo}
                                        onChange={(logo) => setEditing({ ...editing, logo })}
                                    />
                                </div>
                            </div>

                            {error && (
                                <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">
                                    {error}
                                </p>
                            )}

                            <div className="flex justify-end gap-2 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setEditing(null)}
                                    className="rounded-xl border border-[#061827]/20 px-4 py-2 text-sm font-semibold"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="inline-flex items-center gap-2 rounded-xl bg-[#c3a77a] px-5 py-2 text-sm font-bold text-[#061827]"
                                >
                                    {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
                                    Save Developer
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
