"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import {
    Building2,
    Check,
    ImagePlus,
    Loader2,
    Sparkles,
    Trash2,
    Upload,
} from "lucide-react";
import {
    getCategoryMeta,
    PROPERTY_CATEGORIES,
    type PropertyCategory,
    type SizeUnit,
} from "@/lib/categories";
import { createClient } from "@/lib/supabase/client";
import { compressImageFile } from "@/lib/image-compress";
import type { PropertyRow } from "@/types/database";
import type { Media } from "@/types/marketplace";

type Props = {
    userId: string;
    initialData?: Partial<PropertyRow> | null;
    projects?: { id: string; name: string }[];
    onSaved?: (property: PropertyRow) => void;
    onCancel?: () => void;
    compact?: boolean;
};

export function SellPropertyForm({
    userId,
    initialData,
    projects = [],
    onSaved,
    onCancel,
    compact = false,
}: Props) {
    const isEditing = Boolean(initialData?.id);
    const [category, setCategory] = useState<PropertyCategory>(
        ((initialData?.property_category as PropertyCategory) || "house"),
    );
    const catMeta = getCategoryMeta(category);

    const [purpose, setPurpose] = useState<"sale" | "rent" | "short_term_rent">(
        initialData?.purpose || catMeta.allowedPurposes[0],
    );
    const [title, setTitle] = useState(initialData?.title || "");
    const [projectId, setProjectId] = useState(initialData?.project_id || "");
    const [city, setCity] = useState(initialData?.city || "Islamabad");
    const [area, setArea] = useState(initialData?.area || "");
    const [address, setAddress] = useState(initialData?.address || "");
    const [floor, setFloor] = useState(initialData?.floor || "");
    const [bedrooms, setBedrooms] = useState(
        initialData?.bedrooms != null ? String(initialData.bedrooms) : "",
    );
    const [bathrooms, setBathrooms] = useState(
        initialData?.bathrooms != null ? String(initialData.bathrooms) : "",
    );
    const [sizeValue, setSizeValue] = useState(
        initialData?.size_value != null
            ? String(initialData.size_value)
            : initialData?.size_sq_ft != null
              ? String(initialData.size_sq_ft)
              : "",
    );
    const [sizeUnit, setSizeUnit] = useState<SizeUnit>(
        initialData?.size_unit || catMeta.defaultSizeUnit,
    );
    const [price, setPrice] = useState(
        initialData?.price != null && initialData.price > 0
            ? String(initialData.price)
            : "",
    );
    const [furnished, setFurnished] = useState(Boolean(initialData?.furnished));
    const [video, setVideo] = useState(initialData?.video || "");
    const [description, setDescription] = useState(initialData?.description || "");
    const [selectedAmenities, setSelectedAmenities] = useState<string[]>(
        Array.isArray(initialData?.amenities) ? initialData.amenities : [],
    );
    const [categoryDetails, setCategoryDetails] = useState<Record<string, unknown>>(
        (initialData?.category_details as Record<string, unknown>) || {},
    );
    const [images, setImages] = useState<Media[]>(
        Array.isArray(initialData?.images) ? initialData.images : [],
    );
    const [uploading, setUploading] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [quotaHit, setQuotaHit] = useState(false);

    function handleCategoryChange(nextCat: PropertyCategory) {
        setCategory(nextCat);
        const meta = getCategoryMeta(nextCat);
        setSizeUnit(meta.defaultSizeUnit);
        if (!meta.allowedPurposes.includes(purpose)) {
            setPurpose(meta.allowedPurposes[0]);
        }
        setSelectedAmenities([]);
    }

    function toggleAmenity(name: string) {
        setSelectedAmenities((prev) =>
            prev.includes(name) ? prev.filter((a) => a !== name) : [...prev, name],
        );
    }

    async function handleFileUpload(e: ChangeEvent<HTMLInputElement>) {
        const files = e.target.files;
        if (!files || files.length === 0) return;

        setUploading(true);
        setError(null);
        try {
            const supabase = createClient();
            const uploaded: Media[] = [];
            for (const file of Array.from(files)) {
                if (file.size > 10 * 1024 * 1024) {
                    setError(`${file.name} exceeds the 10MB file size limit.`);
                    continue;
                }
                const compressed = await compressImageFile(file);
                const ext = compressed.name.split(".").pop()?.toLowerCase() || "jpg";
                const path = `${userId}/properties/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
                const { error: upErr } = await supabase.storage
                    .from("property-media")
                    .upload(path, compressed, { upsert: false });

                if (upErr) {
                    setError(`Upload failed: ${upErr.message}`);
                    continue;
                }

                const { data: pub } = supabase.storage
                    .from("property-media")
                    .getPublicUrl(path);

                uploaded.push({
                    src: pub.publicUrl,
                    alt: title || `${catMeta.label} photo`,
                    width: 1400,
                    height: 1000,
                });
            }
            if (uploaded.length) setImages((prev) => [...prev, ...uploaded]);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Image upload failed.");
        } finally {
            setUploading(false);
            e.target.value = "";
        }
    }

    async function handleSubmit(e: FormEvent) {
        e.preventDefault();
        setError(null);
        setQuotaHit(false);
        setSubmitting(true);

        const numPrice = Number(price || 0);
        const unitNumber =
            typeof categoryDetails.unit_number === "string"
                ? categoryDetails.unit_number
                : initialData?.unit_number || "";

        const payload = {
            title: title.trim(),
            property_category: category,
            purpose,
            purposes: [purpose],
            project_id: projectId || null,
            unit_number: unitNumber,
            city: city.trim(),
            area: area.trim(),
            address: address.trim() || `${area.trim()}, ${city.trim()}`,
            floor: floor.trim(),
            bedrooms: catMeta.hasBedrooms && bedrooms !== "" ? Number(bedrooms) : null,
            bathrooms: catMeta.hasBathrooms && bathrooms !== "" ? Number(bathrooms) : null,
            size_value: sizeValue !== "" ? Number(sizeValue) : null,
            size_unit: sizeUnit,
            price: numPrice,
            asking_price: purpose === "sale" ? numPrice : null,
            rent_amount: purpose === "rent" ? numPrice : null,
            nightly_rate: purpose === "short_term_rent" ? numPrice : null,
            furnished: Boolean(categoryDetails.furnished ?? furnished),
            occupancy_status:
                categoryDetails.occupancy_status === "rented-out" ||
                categoryDetails.occupancy_status === "vacant"
                    ? categoryDetails.occupancy_status
                    : null,
            video: video.trim(),
            description: description.trim(),
            amenities: selectedAmenities,
            category_details: categoryDetails,
            images,
        };

        try {
            const url = isEditing
                ? `/api/properties/${initialData!.id}`
                : "/api/properties";
            const res = await fetch(url, {
                method: isEditing ? "PATCH" : "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });
            const json = await res.json();
            if (!res.ok) {
                if (json.code === "QUOTA_EXCEEDED") setQuotaHit(true);
                setError(json.error || "Could not save property.");
                return;
            }
            onSaved?.(json.property as PropertyRow);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Network error.");
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            {/* Step 1: Category Selector */}
            <div>
                <label className="mb-2.5 block text-xs font-bold uppercase tracking-wider text-[#8b7654]">
                    1. Select Property Category
                </label>
                <div
                    className={`grid gap-2 ${
                        compact
                            ? "grid-cols-2 sm:grid-cols-3 md:grid-cols-4"
                            : "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4"
                    }`}
                >
                    {PROPERTY_CATEGORIES.map((cat) => {
                        const active = cat.id === category;
                        return (
                            <button
                                key={cat.id}
                                type="button"
                                onClick={() => handleCategoryChange(cat.id)}
                                className={`rounded-xl border px-3 py-2.5 text-left text-xs font-semibold transition ${
                                    active
                                        ? "border-[#c3a77a] bg-[#061827] text-[#f8f6f1] shadow-sm"
                                        : "border-[#061827]/15 bg-white text-[#061827] hover:border-[#c3a77a] hover:bg-[#f8f6f1]"
                                }`}
                            >
                                <span className="block">{cat.shortLabel}</span>
                            </button>
                        );
                    })}
                </div>
                <p className="mt-2 text-xs text-[#68727a]">
                    <Sparkles size={12} className="mr-1 inline text-[#c3a77a]" />
                    {catMeta.description} — the form fields below update automatically for this category.
                </p>
            </div>

            {/* Step 2: Purpose & Core Info */}
            <div className="grid gap-4 sm:grid-cols-2">
                <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#68727a]">
                        Listing Purpose *
                    </label>
                    <select
                        value={purpose}
                        onChange={(e) =>
                            setPurpose(e.target.value as "sale" | "rent" | "short_term_rent")
                        }
                        className="w-full rounded-lg border border-[#061827]/20 bg-white px-3.5 py-2.5 text-sm text-[#061827] outline-none focus:border-[#c3a77a]"
                    >
                        {catMeta.allowedPurposes.includes("sale") && (
                            <option value="sale">For Sale</option>
                        )}
                        {catMeta.allowedPurposes.includes("rent") && (
                            <option value="rent">For Monthly Rent</option>
                        )}
                        {catMeta.allowedPurposes.includes("short_term_rent") && (
                            <option value="short_term_rent">
                                Short-Term / Daily (Airbnb)
                            </option>
                        )}
                    </select>
                </div>

                <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#68727a]">
                        {purpose === "short_term_rent"
                            ? "Nightly Rate (PKR) *"
                            : purpose === "rent"
                              ? "Monthly Rent (PKR) *"
                              : "Asking Price (PKR) *"}
                    </label>
                    <input
                        required
                        type="number"
                        min={0}
                        value={price}
                        onChange={(e) => setPrice(e.target.value)}
                        placeholder={
                            purpose === "short_term_rent"
                                ? "e.g. 12000"
                                : purpose === "rent"
                                  ? "e.g. 85000"
                                  : "e.g. 25000000"
                        }
                        className="w-full rounded-lg border border-[#061827]/20 bg-white px-3.5 py-2.5 text-sm text-[#061827] outline-none focus:border-[#c3a77a]"
                    />
                </div>

                <div className="sm:col-span-2">
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#68727a]">
                        Property Title *
                    </label>
                    <input
                        required
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder={`e.g. Modern ${catMeta.shortLabel} in Bahria Enclave`}
                        className="w-full rounded-lg border border-[#061827]/20 bg-white px-3.5 py-2.5 text-sm text-[#061827] outline-none focus:border-[#c3a77a]"
                    />
                </div>

                <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#68727a]">
                        City *
                    </label>
                    <input
                        required
                        type="text"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="Islamabad"
                        className="w-full rounded-lg border border-[#061827]/20 bg-white px-3.5 py-2.5 text-sm text-[#061827] outline-none focus:border-[#c3a77a]"
                    />
                </div>

                <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#68727a]">
                        Society / Sector / Area *
                    </label>
                    <input
                        required
                        type="text"
                        value={area}
                        onChange={(e) => setArea(e.target.value)}
                        placeholder="e.g. Faisal Margalla City, DHA Phase 2"
                        className="w-full rounded-lg border border-[#061827]/20 bg-white px-3.5 py-2.5 text-sm text-[#061827] outline-none focus:border-[#c3a77a]"
                    />
                </div>

                <div className="sm:col-span-2">
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#68727a]">
                        Complete Address / Street (Optional)
                    </label>
                    <input
                        type="text"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder="Street #, Block, Landmark..."
                        className="w-full rounded-lg border border-[#061827]/20 bg-white px-3.5 py-2.5 text-sm text-[#061827] outline-none focus:border-[#c3a77a]"
                    />
                </div>

                {catMeta.hasProjectLink && projects.length > 0 && (
                    <div className="sm:col-span-2">
                        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#68727a]">
                            Link to Existing Project (Optional — e.g. Rahat Heights)
                        </label>
                        <select
                            value={projectId}
                            onChange={(e) => setProjectId(e.target.value)}
                            className="w-full rounded-lg border border-[#061827]/20 bg-white px-3.5 py-2.5 text-sm text-[#061827] outline-none focus:border-[#c3a77a]"
                        >
                            <option value="">Standalone Listing (No project)</option>
                            {projects.map((p) => (
                                <option key={p.id} value={p.id}>
                                    {p.name}
                                </option>
                            ))}
                        </select>
                    </div>
                )}
            </div>

            {/* Step 3: Size & Rooms */}
            <div className="grid gap-4 sm:grid-cols-4">
                <div className="sm:col-span-2">
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#68727a]">
                        Size / Area
                    </label>
                    <div className="flex gap-2">
                        <input
                            type="number"
                            step="any"
                            min={0}
                            value={sizeValue}
                            onChange={(e) => setSizeValue(e.target.value)}
                            placeholder="e.g. 10"
                            className="w-full rounded-lg border border-[#061827]/20 bg-white px-3.5 py-2.5 text-sm text-[#061827] outline-none focus:border-[#c3a77a]"
                        />
                        <select
                            value={sizeUnit}
                            onChange={(e) => setSizeUnit(e.target.value as SizeUnit)}
                            className="rounded-lg border border-[#061827]/20 bg-white px-3 py-2.5 text-sm text-[#061827] outline-none focus:border-[#c3a77a]"
                        >
                            <option value="sqft">Sq.Ft</option>
                            <option value="marla">Marla</option>
                            <option value="kanal">Kanal</option>
                            <option value="sqyd">Sq.Yd</option>
                        </select>
                    </div>
                </div>

                {catMeta.hasBedrooms && (
                    <div>
                        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#68727a]">
                            Bedrooms
                        </label>
                        <input
                            type="number"
                            min={0}
                            max={30}
                            value={bedrooms}
                            onChange={(e) => setBedrooms(e.target.value)}
                            placeholder="3"
                            className="w-full rounded-lg border border-[#061827]/20 bg-white px-3.5 py-2.5 text-sm text-[#061827] outline-none focus:border-[#c3a77a]"
                        />
                    </div>
                )}

                {catMeta.hasBathrooms && (
                    <div>
                        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#68727a]">
                            Bathrooms
                        </label>
                        <input
                            type="number"
                            min={0}
                            max={30}
                            value={bathrooms}
                            onChange={(e) => setBathrooms(e.target.value)}
                            placeholder="3"
                            className="w-full rounded-lg border border-[#061827]/20 bg-white px-3.5 py-2.5 text-sm text-[#061827] outline-none focus:border-[#c3a77a]"
                        />
                    </div>
                )}

                {catMeta.hasFloor && (
                    <div>
                        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#68727a]">
                            Floor
                        </label>
                        <input
                            type="text"
                            value={floor}
                            onChange={(e) => setFloor(e.target.value)}
                            placeholder="e.g. Ground / 3rd"
                            className="w-full rounded-lg border border-[#061827]/20 bg-white px-3.5 py-2.5 text-sm text-[#061827] outline-none focus:border-[#c3a77a]"
                        />
                    </div>
                )}
            </div>

            {/* Step 4: Dynamic Category-Specific Fields */}
            {catMeta.fields.length > 0 && (
                <div className="rounded-xl border border-[#c3a77a]/35 bg-[#f8f6f1] p-4 sm:p-5">
                    <h3 className="mb-4 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#061827]">
                        <Building2 size={14} className="text-[#c3a77a]" />
                        {catMeta.label} Specific Details
                    </h3>
                    <div className="grid gap-4 sm:grid-cols-2">
                        {catMeta.fields.map((field) => {
                            const val = categoryDetails[field.key];
                            if (field.type === "boolean") {
                                return (
                                    <label
                                        key={field.key}
                                        className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-[#061827]/12 bg-white px-3.5 py-2.5 text-sm text-[#061827]"
                                    >
                                        <input
                                            type="checkbox"
                                            checked={Boolean(val)}
                                            onChange={(e) => {
                                                const checked = e.target.checked;
                                                setCategoryDetails((prev) => ({
                                                    ...prev,
                                                    [field.key]: checked,
                                                }));
                                                if (field.key === "furnished") setFurnished(checked);
                                            }}
                                            className="h-4 w-4 accent-[#061827]"
                                        />
                                        <span>{field.label}</span>
                                    </label>
                                );
                            }
                            if (field.type === "select") {
                                return (
                                    <div key={field.key}>
                                        <label className="mb-1.5 block text-xs font-semibold text-[#68727a]">
                                            {field.label}
                                        </label>
                                        <select
                                            value={typeof val === "string" ? val : ""}
                                            onChange={(e) =>
                                                setCategoryDetails((prev) => ({
                                                    ...prev,
                                                    [field.key]: e.target.value,
                                                }))
                                            }
                                            className="w-full rounded-lg border border-[#061827]/20 bg-white px-3 py-2 text-sm text-[#061827] outline-none focus:border-[#c3a77a]"
                                        >
                                            <option value="">Select...</option>
                                            {field.options?.map((opt) => (
                                                <option key={opt.value} value={opt.value}>
                                                    {opt.label}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                );
                            }
                            if (field.type === "textarea") {
                                return (
                                    <div key={field.key} className="sm:col-span-2">
                                        <label className="mb-1.5 block text-xs font-semibold text-[#68727a]">
                                            {field.label}
                                        </label>
                                        <textarea
                                            rows={3}
                                            value={typeof val === "string" ? val : ""}
                                            placeholder={field.placeholder}
                                            onChange={(e) =>
                                                setCategoryDetails((prev) => ({
                                                    ...prev,
                                                    [field.key]: e.target.value,
                                                }))
                                            }
                                            className="w-full rounded-lg border border-[#061827]/20 bg-white px-3 py-2 text-sm text-[#061827] outline-none focus:border-[#c3a77a]"
                                        />
                                    </div>
                                );
                            }
                            return (
                                <div key={field.key}>
                                    <label className="mb-1.5 block text-xs font-semibold text-[#68727a]">
                                        {field.label}
                                    </label>
                                    <input
                                        type={field.type}
                                        value={
                                            typeof val === "string" || typeof val === "number"
                                                ? String(val)
                                                : ""
                                        }
                                        placeholder={field.placeholder}
                                        onChange={(e) =>
                                            setCategoryDetails((prev) => ({
                                                ...prev,
                                                [field.key]:
                                                    field.type === "number" && e.target.value !== ""
                                                        ? Number(e.target.value)
                                                        : e.target.value,
                                            }))
                                        }
                                        className="w-full rounded-lg border border-[#061827]/20 bg-white px-3 py-2 text-sm text-[#061827] outline-none focus:border-[#c3a77a]"
                                    />
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* Step 5: Amenities */}
            <div>
                <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#68727a]">
                    Key Features & Amenities
                </label>
                <div className="flex flex-wrap gap-2">
                    {catMeta.amenities.map((amenity) => {
                        const checked = selectedAmenities.includes(amenity);
                        return (
                            <button
                                key={amenity}
                                type="button"
                                onClick={() => toggleAmenity(amenity)}
                                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                                    checked
                                        ? "border-[#061827] bg-[#061827] text-[#f8f6f1]"
                                        : "border-[#061827]/15 bg-white text-[#061827] hover:border-[#c3a77a]"
                                }`}
                            >
                                {checked && <Check size={12} />}
                                {amenity}
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Step 6: Photos Upload */}
            <div>
                <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#68727a]">
                    Property Photos
                </label>
                <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#c3a77a]/60 bg-[#f8f6f1] px-4 py-6 text-center transition hover:border-[#061827]">
                    {uploading ? (
                        <Loader2 size={24} className="animate-spin text-[#061827]" />
                    ) : (
                        <ImagePlus size={24} className="text-[#8b7654]" />
                    )}
                    <span className="mt-2 text-sm font-semibold text-[#061827]">
                        {uploading ? "Uploading to cloud..." : "Click to upload property images"}
                    </span>
                    <span className="mt-0.5 text-xs text-[#68727a]">
                        JPG, PNG, WebP (Max 10MB each)
                    </span>
                    <input
                        type="file"
                        multiple
                        accept="image/*"
                        onChange={handleFileUpload}
                        className="sr-only"
                        disabled={uploading}
                    />
                </label>

                {images.length > 0 && (
                    <div className="mt-3 grid grid-cols-3 gap-2.5 sm:grid-cols-5">
                        {images.map((img, i) => (
                            <div
                                key={`${img.src}-${i}`}
                                className="group relative aspect-[4/3] overflow-hidden rounded-lg border border-[#061827]/10 bg-gray-100"
                            >
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                    src={img.src}
                                    alt={img.alt}
                                    className="h-full w-full object-cover"
                                />
                                <button
                                    type="button"
                                    onClick={() =>
                                        setImages((prev) => prev.filter((_, idx) => idx !== i))
                                    }
                                    className="absolute right-1.5 top-1.5 rounded-full bg-[#061827]/85 p-1 text-white opacity-90 hover:bg-red-600"
                                    aria-label="Remove image"
                                >
                                    <Trash2 size={12} />
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Video URL & Description */}
            <div className="grid gap-4">
                <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#68727a]">
                        Video Tour URL (Optional — Pro/Business Plan)
                    </label>
                    <input
                        type="url"
                        value={video}
                        onChange={(e) => setVideo(e.target.value)}
                        placeholder="https://youtube.com/... or direct MP4 URL"
                        className="w-full rounded-lg border border-[#061827]/20 bg-white px-3.5 py-2.5 text-sm text-[#061827] outline-none focus:border-[#c3a77a]"
                    />
                </div>
                <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#68727a]">
                        Property Description
                    </label>
                    <textarea
                        rows={6}
                        data-lenis-prevent
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Location advantages, nearby schools/markets, payment terms, condition..."
                        className="min-h-[150px] w-full resize-y overflow-y-auto overscroll-contain rounded-lg border border-[#061827]/20 bg-white px-3.5 py-2.5 text-sm text-[#061827] outline-none focus:border-[#c3a77a]"
                    />
                </div>
            </div>

            {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    <p>{error}</p>
                    {quotaHit && (
                        <Link
                            href="/packages"
                            className="mt-2 inline-flex items-center gap-1 font-bold text-[#061827] underline"
                        >
                            Upgrade Package (Pro Rs 1,000 / Business Rs 1,500) →
                        </Link>
                    )}
                </div>
            )}

            <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[#061827]/10 pt-4">
                {onCancel && (
                    <button
                        type="button"
                        onClick={onCancel}
                        className="rounded-xl border border-[#061827]/20 px-5 py-2.5 text-sm font-semibold text-[#061827] hover:bg-[#f4f1ea]"
                    >
                        Cancel
                    </button>
                )}
                <button
                    type="submit"
                    disabled={submitting || uploading}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#061827] px-6 py-3 text-sm font-bold text-[#f8f6f1] transition hover:bg-[#0e2d47] disabled:opacity-60"
                >
                    {submitting ? (
                        <Loader2 size={16} className="animate-spin text-[#c3a77a]" />
                    ) : (
                        <Upload size={16} className="text-[#c3a77a]" />
                    )}
                    {isEditing ? "Save Changes" : "Publish Property Listing"}
                </button>
            </div>
        </form>
    );
}
