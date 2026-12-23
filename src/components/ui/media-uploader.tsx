"use client";

import { useState, type ChangeEvent } from "react";
import { FileText, ImagePlus, Loader2, Trash2, UploadCloud } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { compressImageFile } from "@/lib/image-compress";
import type { Media } from "@/types/marketplace";

type BaseProps = {
    userId: string;
    folder: string;
    label?: string;
    hint?: string;
    accept?: string;
    multiple?: boolean;
};

export function SingleMediaUploader({
    userId,
    folder,
    label = "Upload Image",
    hint = "JPG, PNG, WebP or AVIF (Max 10MB)",
    accept = "image/*",
    value,
    onChange,
}: BaseProps & {
    value: Media | null;
    onChange: (media: Media | null) => void;
}) {
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    async function handleUpload(e: ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0];
        if (!file) return;
        if (file.size > 10 * 1024 * 1024) {
            setError(`${file.name} exceeds the 10MB limit.`);
            e.target.value = "";
            return;
        }
        setUploading(true);
        setError(null);
        try {
            const supabase = createClient();
            const compressed = await compressImageFile(file);
            const ext = compressed.name.split(".").pop()?.toLowerCase() || "jpg";
            const path = `${userId}/${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
            const { error: upErr } = await supabase.storage
                .from("property-media")
                .upload(path, compressed, { upsert: false });
            if (upErr) {
                setError(`Upload failed: ${upErr.message}`);
                return;
            }
            const { data } = supabase.storage.from("property-media").getPublicUrl(path);
            onChange({
                src: data.publicUrl,
                alt: value?.alt || file.name.replace(/\.[^/.]+$/, ""),
                width: 1400,
                height: 1000,
            });
        } catch (err) {
            setError(err instanceof Error ? err.message : "Upload failed.");
        } finally {
            setUploading(false);
            e.target.value = "";
        }
    }

    return (
        <div className="space-y-3">
            {value?.src ? (
                <div className="overflow-hidden rounded-xl border border-[#061827]/15 bg-white">
                    <div className="relative aspect-[16/9] max-h-64 w-full bg-[#f4f1ea]">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                            src={value.src}
                            alt={value.alt || label}
                            className="h-full w-full object-cover"
                        />
                        <div className="absolute right-3 top-3 flex gap-2">
                            <label className="cursor-pointer rounded-lg bg-[#061827]/90 px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#061827]">
                                {uploading ? "Uploading..." : "Replace"}
                                <input
                                    type="file"
                                    accept={accept}
                                    onChange={handleUpload}
                                    className="sr-only"
                                    disabled={uploading}
                                />
                            </label>
                            <button
                                type="button"
                                onClick={() => onChange(null)}
                                className="rounded-lg bg-red-600/90 p-1.5 text-white hover:bg-red-700"
                                aria-label="Remove image"
                            >
                                <Trash2 size={14} />
                            </button>
                        </div>
                    </div>
                    <div className="border-t border-[#061827]/10 p-3">
                        <input
                            type="text"
                            value={value.alt || ""}
                            onChange={(e) => onChange({ ...value, alt: e.target.value })}
                            placeholder="Caption / alt description"
                            className="w-full rounded-lg border border-[#061827]/15 px-3 py-1.5 text-xs outline-none focus:border-[#c3a77a]"
                        />
                    </div>
                </div>
            ) : (
                <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#c3a77a]/65 bg-[#f8f6f1] px-4 py-8 text-center transition hover:border-[#061827]">
                    {uploading ? (
                        <Loader2 size={24} className="animate-spin text-[#061827]" />
                    ) : (
                        <ImagePlus size={26} className="text-[#8b7654]" />
                    )}
                    <span className="mt-2 text-sm font-semibold text-[#061827]">
                        {uploading ? "Uploading to cloud storage..." : label}
                    </span>
                    <span className="mt-0.5 text-xs text-[#68727a]">{hint}</span>
                    <input
                        type="file"
                        accept={accept}
                        onChange={handleUpload}
                        className="sr-only"
                        disabled={uploading}
                    />
                </label>
            )}
            {error && <p className="text-xs font-medium text-red-600">{error}</p>}
        </div>
    );
}

export function MultiMediaUploader({
    userId,
    folder,
    label = "Click to upload images",
    hint = "Select one or multiple images (JPG, PNG, WebP · Max 10MB each)",
    accept = "image/*",
    values,
    onChange,
}: BaseProps & {
    values: Media[];
    onChange: (items: Media[]) => void;
}) {
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    async function handleUpload(e: ChangeEvent<HTMLInputElement>) {
        const files = e.target.files;
        if (!files || files.length === 0) return;

        setUploading(true);
        setError(null);
        try {
            const supabase = createClient();
            const uploaded: Media[] = [];
            for (const file of Array.from(files)) {
                if (file.size > 10 * 1024 * 1024) {
                    setError(`${file.name} exceeds the 10MB limit.`);
                    continue;
                }
                const compressed = await compressImageFile(file);
                const ext = compressed.name.split(".").pop()?.toLowerCase() || "jpg";
                const path = `${userId}/${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
                const { error: upErr } = await supabase.storage
                    .from("property-media")
                    .upload(path, compressed, { upsert: false });
                if (upErr) {
                    setError(`Upload failed: ${upErr.message}`);
                    continue;
                }
                const { data } = supabase.storage.from("property-media").getPublicUrl(path);
                uploaded.push({
                    src: data.publicUrl,
                    alt: file.name.replace(/\.[^/.]+$/, "").replace(/[-_]+/g, " "),
                    width: 1400,
                    height: 1000,
                });
            }
            if (uploaded.length) onChange([...values, ...uploaded]);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Upload failed.");
        } finally {
            setUploading(false);
            e.target.value = "";
        }
    }

    return (
        <div className="space-y-3">
            <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#c3a77a]/65 bg-[#f8f6f1] px-4 py-6 text-center transition hover:border-[#061827]">
                {uploading ? (
                    <Loader2 size={22} className="animate-spin text-[#061827]" />
                ) : (
                    <UploadCloud size={24} className="text-[#8b7654]" />
                )}
                <span className="mt-2 text-sm font-semibold text-[#061827]">
                    {uploading ? "Uploading files..." : label}
                </span>
                <span className="mt-0.5 text-xs text-[#68727a]">{hint}</span>
                <input
                    type="file"
                    multiple
                    accept={accept}
                    onChange={handleUpload}
                    className="sr-only"
                    disabled={uploading}
                />
            </label>

            {error && <p className="text-xs font-medium text-red-600">{error}</p>}

            {values.length > 0 && (
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {values.map((item, idx) => {
                        const isPdf = item.src.toLowerCase().includes(".pdf");
                        return (
                            <div
                                key={`${item.src}-${idx}`}
                                className="overflow-hidden rounded-xl border border-[#061827]/12 bg-white"
                            >
                                <div className="relative h-36 bg-[#f4f1ea]">
                                    {isPdf ? (
                                        <a
                                            href={item.src}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="flex h-full flex-col items-center justify-center gap-2 text-[#061827] hover:text-[#8b7654]"
                                        >
                                            <FileText size={32} className="text-[#c3a77a]" />
                                            <span className="text-xs font-semibold">Open PDF</span>
                                        </a>
                                    ) : (
                                        /* eslint-disable-next-line @next/next/no-img-element */
                                        <img
                                            src={item.src}
                                            alt={item.alt || "Uploaded media"}
                                            className={`h-full w-full ${folder.includes("floor-plans") ? "object-contain bg-white p-1" : "object-cover"}`}
                                        />
                                    )}
                                    <button
                                        type="button"
                                        onClick={() =>
                                            onChange(values.filter((_, i) => i !== idx))
                                        }
                                        className="absolute right-2 top-2 rounded-full bg-[#061827]/85 p-1.5 text-white hover:bg-red-600"
                                        aria-label="Remove item"
                                    >
                                        <Trash2 size={12} />
                                    </button>
                                </div>
                                <div className="border-t border-[#061827]/10 p-2.5">
                                    <input
                                        type="text"
                                        value={item.alt || ""}
                                        onChange={(e) => {
                                            const copy = [...values];
                                            copy[idx] = { ...item, alt: e.target.value };
                                            onChange(copy);
                                        }}
                                        placeholder="Caption / label (e.g. Ground floor plan)"
                                        className="w-full rounded-lg border border-[#061827]/15 px-2.5 py-1.5 text-xs outline-none focus:border-[#c3a77a]"
                                    />
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}

export function PdfFileUploader({
    userId,
    folder,
    label = "Upload PDF Document",
    hint = "PDF up to 10MB",
    value,
    onChange,
}: Omit<BaseProps, "accept" | "multiple"> & {
    value: string;
    onChange: (url: string) => void;
}) {
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    async function handleUpload(e: ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0];
        if (!file) return;
        if (file.size > 10 * 1024 * 1024) {
            setError(`${file.name} exceeds the 10MB limit.`);
            e.target.value = "";
            return;
        }
        setUploading(true);
        setError(null);
        try {
            const supabase = createClient();
            const path = `${userId}/${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.pdf`;
            const { error: upErr } = await supabase.storage
                .from("property-media")
                .upload(path, file, {
                    contentType: "application/pdf",
                    upsert: false,
                });
            if (upErr) {
                setError(`Upload failed: ${upErr.message}`);
                return;
            }
            const { data } = supabase.storage.from("property-media").getPublicUrl(path);
            onChange(data.publicUrl);
        } catch (err) {
            setError(err instanceof Error ? err.message : "PDF upload failed.");
        } finally {
            setUploading(false);
            e.target.value = "";
        }
    }

    return (
        <div className="space-y-2.5">
            {value ? (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#061827]/15 bg-[#f8f6f1] p-3.5">
                    <a
                        href={value}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-w-0 items-center gap-2.5 text-sm font-semibold text-[#061827] hover:text-[#8b7654]"
                    >
                        <FileText size={20} className="shrink-0 text-[#c3a77a]" />
                        <span className="truncate">{value.split("/").pop() || "Uploaded PDF"}</span>
                    </a>
                    <div className="flex items-center gap-2">
                        <label className="cursor-pointer rounded-lg border border-[#061827]/20 bg-white px-3 py-1.5 text-xs font-semibold text-[#061827] hover:bg-[#ebe7df]">
                            {uploading ? "Uploading..." : "Replace PDF"}
                            <input
                                type="file"
                                accept="application/pdf,.pdf"
                                onChange={handleUpload}
                                className="sr-only"
                                disabled={uploading}
                            />
                        </label>
                        <button
                            type="button"
                            onClick={() => onChange("")}
                            className="rounded-lg border border-red-200 bg-white p-1.5 text-red-600 hover:bg-red-50"
                            aria-label="Remove PDF"
                        >
                            <Trash2 size={14} />
                        </button>
                    </div>
                </div>
            ) : (
                <label className="flex cursor-pointer items-center justify-center gap-3 rounded-xl border-2 border-dashed border-[#c3a77a]/65 bg-[#f8f6f1] px-4 py-5 text-center transition hover:border-[#061827]">
                    {uploading ? (
                        <Loader2 size={20} className="animate-spin text-[#061827]" />
                    ) : (
                        <FileText size={22} className="text-[#8b7654]" />
                    )}
                    <div className="text-left">
                        <span className="block text-sm font-semibold text-[#061827]">
                            {uploading ? "Uploading PDF..." : label}
                        </span>
                        <span className="block text-xs text-[#68727a]">{hint}</span>
                    </div>
                    <input
                        type="file"
                        accept="application/pdf,.pdf"
                        onChange={handleUpload}
                        className="sr-only"
                        disabled={uploading}
                    />
                </label>
            )}
            {error && <p className="text-xs font-medium text-red-600">{error}</p>}
        </div>
    );
}
