"use client";

import { useState, type FormEvent } from "react";
import {
    Building2,
    FileText,
    Image as ImageIcon,
    Layers,
    Loader2,
    MapPin,
    Plus,
    Save,
    Sparkles,
    X,
} from "lucide-react";
import {
    PREDEFINED_PROJECT_AMENITIES,
    PREDEFINED_PROJECT_CATEGORIES,
    PROJECT_TYPES,
} from "@/lib/project-presets";
import {
    MultiMediaUploader,
    PdfFileUploader,
    SingleMediaUploader,
} from "@/components/ui/media-uploader";
import type { ProjectRow } from "@/types/database";
import type { Media } from "@/types/marketplace";

type SectionTab =
    | "overview"
    | "categories-amenities"
    | "media"
    | "floor-plans"
    | "location"
    | "payment";

export function ProjectEditorForm({
    userId,
    initialData,
    developers = [],
    isAdmin = false,
    onSaved,
    onCancel,
}: {
    userId: string;
    initialData?: Partial<ProjectRow> | null;
    developers?: { id: string; name: string }[];
    isAdmin?: boolean;
    onSaved: (project: ProjectRow) => void;
    onCancel?: () => void;
}) {
    const isEditing = Boolean(initialData?.id);
    const [section, setSection] = useState<SectionTab>("overview");

    // Basic Info & Overview
    const [name, setName] = useState(initialData?.name || "");
    const [city, setCity] = useState(initialData?.city || "Islamabad");
    const [area, setArea] = useState(initialData?.area || "");
    const [address, setAddress] = useState(initialData?.address || "");
    const [developerId, setDeveloperId] = useState(initialData?.developer_id || "");
    const [projectType, setProjectType] = useState(initialData?.project_type || "Mixed-use");
    const [status, setStatus] = useState<"draft" | "pending" | "published" | "archived">(
        initialData?.status || "published",
    );
    const [featured, setFeatured] = useState(Boolean(initialData?.featured));
    const [overview, setOverview] = useState(initialData?.overview || "");
    const [descriptionText, setDescriptionText] = useState(
        Array.isArray(initialData?.description) ? initialData.description.join("\n\n") : "",
    );

    // Categories (Predefined Dropdown + "Other")
    const [categories, setCategories] = useState<string[]>(
        Array.isArray(initialData?.categories) ? initialData.categories : [],
    );
    const [catSelect, setCatSelect] = useState("");
    const [customCategory, setCustomCategory] = useState("");

    // Amenities (Selected items are hidden from available pool)
    const [amenities, setAmenities] = useState<string[]>(
        Array.isArray(initialData?.amenities) ? initialData.amenities : [],
    );
    const [customAmenity, setCustomAmenity] = useState("");

    // Media (Real Uploads)
    const [cover, setCover] = useState<Media | null>(initialData?.cover ?? null);
    const [gallery, setGallery] = useState<Media[]>(
        Array.isArray(initialData?.gallery) ? initialData.gallery : [],
    );
    const [floorPlans, setFloorPlans] = useState<Media[]>(
        Array.isArray(initialData?.floor_plans) ? initialData.floor_plans : [],
    );
    const [locationMap, setLocationMap] = useState<Media | null>(
        initialData?.location_map ?? null,
    );
    const [brochure, setBrochure] = useState(initialData?.brochure || "");

    // Payment Plan
    const [hasPlan, setHasPlan] = useState(Boolean(initialData?.payment_plan));
    const [downPercent, setDownPercent] = useState(
        initialData?.payment_plan?.downPercent != null
            ? String(initialData.payment_plan.downPercent)
            : "25",
    );
    const [installmentCount, setInstallmentCount] = useState(
        initialData?.payment_plan?.count != null
            ? String(initialData.payment_plan.count)
            : "8",
    );
    const [planSourceLabel, setPlanSourceLabel] = useState(
        initialData?.payment_plan?.sourceLabel || "Developer payment plan",
    );
    const [planPdfUrl, setPlanPdfUrl] = useState(initialData?.payment_plan?.source || "");
    const [planNote, setPlanNote] = useState(initialData?.payment_plan?.note || "");

    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [savedMsg, setSavedMsg] = useState<string | null>(null);

    // Filter out already-selected amenities from the available pool
    const availableAmenities = PREDEFINED_PROJECT_AMENITIES.filter(
        (item) => !amenities.some((sel) => sel.toLowerCase() === item.toLowerCase()),
    );

    const availableCategories = PREDEFINED_PROJECT_CATEGORIES.filter(
        (item) => !categories.some((sel) => sel.toLowerCase() === item.toLowerCase()),
    );

    function handleAddCategoryFromDropdown(value: string) {
        setCatSelect(value);
        if (!value || value === "__other__") return;
        if (!categories.includes(value)) {
            setCategories((prev) => [...prev, value]);
        }
        setCatSelect("");
    }

    function handleAddCustomCategory() {
        const trimmed = customCategory.trim();
        if (!trimmed) return;
        if (!categories.some((c) => c.toLowerCase() === trimmed.toLowerCase())) {
            setCategories((prev) => [...prev, trimmed]);
        }
        setCustomCategory("");
        setCatSelect("");
    }

    function handleSelectAmenity(item: string) {
        if (!amenities.some((a) => a.toLowerCase() === item.toLowerCase())) {
            setAmenities((prev) => [...prev, item]);
        }
    }

    function handleAddCustomAmenity() {
        const trimmed = customAmenity.trim();
        if (!trimmed) return;
        if (!amenities.some((a) => a.toLowerCase() === trimmed.toLowerCase())) {
            setAmenities((prev) => [...prev, trimmed]);
        }
        setCustomAmenity("");
    }

    async function handleSubmit(e: FormEvent) {
        e.preventDefault();
        setBusy(true);
        setError(null);
        setSavedMsg(null);

        const payload = {
            name: name.trim(),
            city: city.trim(),
            area: area.trim(),
            address: address.trim() || `${area.trim()}, ${city.trim()}`,
            developer_id: developerId || null,
            project_type: projectType,
            status,
            ...(isAdmin ? { featured } : {}),
            overview: overview.trim(),
            description: descriptionText
                .split(/\n{2,}/)
                .map((p) => p.trim())
                .filter(Boolean),
            categories,
            amenities,
            cover: cover ?? undefined,
            gallery,
            floor_plans: floorPlans,
            location_map: locationMap,
            brochure: brochure.trim() || null,
            payment_plan: hasPlan
                ? {
                      downPercent: Number(downPercent || 25),
                      count: Number(installmentCount || 8),
                      frequency: "quarterly" as const,
                      source: planPdfUrl.trim(),
                      sourceLabel: planSourceLabel.trim() || "Developer payment plan",
                      note: planNote.trim() || undefined,
                  }
                : null,
        };

        try {
            const url = isEditing ? `/api/projects/${initialData!.id}` : "/api/projects";
            const res = await fetch(url, {
                method: isEditing ? "PATCH" : "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });
            const json = await res.json();
            if (!res.ok) {
                setError(json.error || "Could not save project.");
                return;
            }
            setSavedMsg("Project saved successfully!");
            onSaved(json.project as ProjectRow);
        } catch {
            setError("Network error. Please try again.");
        } finally {
            setBusy(false);
        }
    }

    const tabs: { id: SectionTab; label: string; icon: typeof Building2 }[] = [
        { id: "overview", label: "Overview & Details", icon: Building2 },
        { id: "categories-amenities", label: "Categories & Amenities", icon: Sparkles },
        { id: "media", label: "Cover & Gallery", icon: ImageIcon },
        { id: "floor-plans", label: "Floor Plans", icon: Layers },
        { id: "location", label: "Location & Map", icon: MapPin },
        { id: "payment", label: "Payment Plan & Brochure", icon: FileText },
    ];

    const mapParts = [address, area, city, "Pakistan"]
        .map((p) => p.trim())
        .filter(Boolean)
        .filter((part, idx, arr) =>
            arr.findIndex((other) => other.toLowerCase() === part.toLowerCase()) === idx &&
            !arr.some(
                (other, oIdx) =>
                    oIdx !== idx &&
                    other.length > part.length &&
                    other.toLowerCase().includes(part.toLowerCase()),
            ),
        );
    const mapQuery = encodeURIComponent(mapParts.join(", ") || "Islamabad, Pakistan");

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            {/* Section Navigation */}
            <div className="flex flex-wrap gap-2 rounded-2xl border border-[#061827]/10 bg-[#f8f6f1] p-2">
                {tabs.map(({ id, label, icon: Icon }) => (
                    <button
                        key={id}
                        type="button"
                        onClick={() => setSection(id)}
                        className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                            section === id
                                ? "bg-[#061827] text-[#f8f6f1] shadow-sm"
                                : "text-[#061827]/75 hover:bg-white hover:text-[#061827]"
                        }`}
                    >
                        <Icon size={14} className={section === id ? "text-[#d8c09a]" : ""} />
                        {label}
                    </button>
                ))}
            </div>

            {/* Section 1: Overview & Details */}
            {section === "overview" && (
                <div className="space-y-5 rounded-2xl border border-[#061827]/10 bg-white p-6">
                    <div>
                        <h3 className="text-base font-semibold text-[#061827]">
                            Project Identity & Overview
                        </h3>
                        <p className="text-xs text-[#68727a]">
                            These details appear in the hero banner and overview section of the project page.
                        </p>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#68727a]">
                                Project Name *
                            </label>
                            <input
                                required
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="e.g. Rahat Heights"
                                className="w-full rounded-xl border border-[#061827]/20 px-3.5 py-2.5 text-sm outline-none focus:border-[#c3a77a]"
                            />
                        </div>

                        <div>
                            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#68727a]">
                                Project Type
                            </label>
                            <select
                                value={projectType}
                                onChange={(e) => setProjectType(e.target.value)}
                                className="w-full rounded-xl border border-[#061827]/20 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#c3a77a]"
                            >
                                {PROJECT_TYPES.map((t) => (
                                    <option key={t} value={t}>
                                        {t}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#68727a]">
                                City *
                            </label>
                            <input
                                required
                                value={city}
                                onChange={(e) => setCity(e.target.value)}
                                placeholder="Islamabad"
                                className="w-full rounded-xl border border-[#061827]/20 px-3.5 py-2.5 text-sm outline-none focus:border-[#c3a77a]"
                            />
                        </div>

                        <div>
                            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#68727a]">
                                Area / Society *
                            </label>
                            <input
                                required
                                value={area}
                                onChange={(e) => setArea(e.target.value)}
                                placeholder="e.g. Faisal Margalla City (FMC)"
                                className="w-full rounded-xl border border-[#061827]/20 px-3.5 py-2.5 text-sm outline-none focus:border-[#c3a77a]"
                            />
                        </div>

                        <div className="sm:col-span-2">
                            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#68727a]">
                                Full Address
                            </label>
                            <input
                                value={address}
                                onChange={(e) => setAddress(e.target.value)}
                                placeholder="Street, Block, Society, City"
                                className="w-full rounded-xl border border-[#061827]/20 px-3.5 py-2.5 text-sm outline-none focus:border-[#c3a77a]"
                            />
                        </div>

                        {developers.length > 0 && (
                            <div>
                                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#68727a]">
                                    Developer
                                </label>
                                <select
                                    value={developerId}
                                    onChange={(e) => setDeveloperId(e.target.value)}
                                    className="w-full rounded-xl border border-[#061827]/20 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#c3a77a]"
                                >
                                    <option value="">Select developer...</option>
                                    {developers.map((d) => (
                                        <option key={d.id} value={d.id}>
                                            {d.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        )}

                        <div>
                            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#68727a]">
                                Publish Status
                            </label>
                            <select
                                value={status}
                                onChange={(e) =>
                                    setStatus(
                                        e.target.value as
                                            | "draft"
                                            | "pending"
                                            | "published"
                                            | "archived",
                                    )
                                }
                                className="w-full rounded-xl border border-[#061827]/20 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#c3a77a]"
                            >
                                <option value="published">Published (Live)</option>
                                <option value="draft">Draft</option>
                                <option value="pending">Pending Review</option>
                                <option value="archived">Archived</option>
                            </select>
                        </div>

                        <div className="sm:col-span-2">
                            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#68727a]">
                                Headline / Tagline
                            </label>
                            <input
                                value={overview}
                                onChange={(e) => setOverview(e.target.value)}
                                placeholder="e.g. City connections. A Margalla setting."
                                className="w-full rounded-xl border border-[#061827]/20 px-3.5 py-2.5 text-sm outline-none focus:border-[#c3a77a]"
                            />
                        </div>

                        <div className="sm:col-span-2">
                            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#68727a]">
                                Full Project Description (Scrollable — separate paragraphs with a blank line)
                            </label>
                            <textarea
                                rows={10}
                                data-lenis-prevent
                                value={descriptionText}
                                onChange={(e) => setDescriptionText(e.target.value)}
                                placeholder="Write a detailed overview of the project, architecture, location advantages, unit options, and investment value..."
                                className="min-h-[240px] w-full resize-y overflow-y-auto overscroll-contain rounded-xl border border-[#061827]/20 px-4 py-3 text-sm leading-relaxed outline-none focus:border-[#c3a77a]"
                            />
                        </div>

                        {isAdmin && (
                            <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-[#c3a77a]/40 bg-[#f8f6f1] px-4 py-3 text-sm font-medium text-[#061827] sm:col-span-2">
                                <input
                                    type="checkbox"
                                    checked={featured}
                                    onChange={(e) => setFeatured(e.target.checked)}
                                    className="h-4 w-4 accent-[#061827]"
                                />
                                <span>Mark as Featured Project on Homepage & Directory</span>
                            </label>
                        )}
                    </div>
                </div>
            )}

            {/* Section 2: Predefined Categories (with Other) & Amenities (hides selected) */}
            {section === "categories-amenities" && (
                <div className="space-y-6">
                    {/* Categories */}
                    <div className="rounded-2xl border border-[#061827]/10 bg-white p-6">
                        <h3 className="text-base font-semibold text-[#061827]">
                            Project Categories
                        </h3>
                        <p className="mt-0.5 text-xs text-[#68727a]">
                            Select categories from the dropdown. Choose &quot;Other (Custom)&quot; to add any custom category.
                        </p>

                        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                            <select
                                value={catSelect}
                                onChange={(e) => handleAddCategoryFromDropdown(e.target.value)}
                                className="flex-1 rounded-xl border border-[#061827]/20 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#c3a77a]"
                            >
                                <option value="">+ Select a category to add...</option>
                                {availableCategories.map((c) => (
                                    <option key={c} value={c}>
                                        {c}
                                    </option>
                                ))}
                                <option value="__other__">Other (Custom category...)</option>
                            </select>

                            {catSelect === "__other__" && (
                                <div className="flex flex-1 gap-2">
                                    <input
                                        type="text"
                                        autoFocus
                                        value={customCategory}
                                        onChange={(e) => setCustomCategory(e.target.value)}
                                        onKeyDown={(e) => {
                                            if (e.key === "Enter") {
                                                e.preventDefault();
                                                handleAddCustomCategory();
                                            }
                                        }}
                                        placeholder="Type custom category name..."
                                        className="flex-1 rounded-xl border border-[#c3a77a] px-3.5 py-2.5 text-sm outline-none"
                                    />
                                    <button
                                        type="button"
                                        onClick={handleAddCustomCategory}
                                        className="inline-flex items-center gap-1 rounded-xl bg-[#061827] px-4 py-2.5 text-xs font-bold text-white"
                                    >
                                        <Plus size={14} /> Add
                                    </button>
                                </div>
                            )}
                        </div>

                        {/* Selected Categories */}
                        <div className="mt-4">
                            <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-[#8b7654]">
                                Selected Categories ({categories.length})
                            </p>
                            {categories.length === 0 ? (
                                <p className="text-xs text-[#68727a]">No categories selected yet.</p>
                            ) : (
                                <div className="flex flex-wrap gap-2">
                                    {categories.map((cat) => (
                                        <span
                                            key={cat}
                                            className="inline-flex items-center gap-1.5 rounded-full bg-[#061827] px-3.5 py-1.5 text-xs font-semibold text-[#f8f6f1]"
                                        >
                                            {cat}
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setCategories((prev) =>
                                                        prev.filter((c) => c !== cat),
                                                    )
                                                }
                                                aria-label={`Remove ${cat}`}
                                                className="rounded-full p-0.5 text-white/75 hover:bg-white/20 hover:text-white"
                                            >
                                                <X size={12} />
                                            </button>
                                        </span>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Amenities — selected items automatically disappear from available pool */}
                    <div className="rounded-2xl border border-[#061827]/10 bg-white p-6">
                        <h3 className="text-base font-semibold text-[#061827]">
                            Features & Amenities
                        </h3>
                        <p className="mt-0.5 text-xs text-[#68727a]">
                            Click an amenity below to add it — selected amenities automatically move up and are hidden from the available list.
                        </p>

                        {/* Selected Amenities */}
                        <div className="mt-4 rounded-xl border border-[#c3a77a]/40 bg-[#f8f6f1] p-4">
                            <p className="mb-2.5 text-[11px] font-bold uppercase tracking-wider text-[#8b7654]">
                                Selected Amenities ({amenities.length})
                            </p>
                            {amenities.length === 0 ? (
                                <p className="text-xs text-[#68727a]">
                                    No amenities selected yet. Choose from the list below.
                                </p>
                            ) : (
                                <div className="flex flex-wrap gap-2">
                                    {amenities.map((a) => (
                                        <span
                                            key={a}
                                            className="inline-flex items-center gap-1.5 rounded-full bg-[#061827] px-3.5 py-1.5 text-xs font-semibold text-[#f8f6f1]"
                                        >
                                            {a}
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setAmenities((prev) =>
                                                        prev.filter((x) => x !== a),
                                                    )
                                                }
                                                aria-label={`Remove ${a}`}
                                                className="rounded-full p-0.5 text-white/75 hover:bg-white/20 hover:text-white"
                                            >
                                                <X size={12} />
                                            </button>
                                        </span>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Available Pool (hides already selected!) */}
                        <div className="mt-4">
                            <p className="mb-2.5 text-[11px] font-bold uppercase tracking-wider text-[#68727a]">
                                Available Amenities ({availableAmenities.length})
                            </p>
                            {availableAmenities.length === 0 ? (
                                <p className="text-xs text-emerald-700">
                                    All predefined amenities have been selected!
                                </p>
                            ) : (
                                <div className="flex flex-wrap gap-2">
                                    {availableAmenities.map((item) => (
                                        <button
                                            key={item}
                                            type="button"
                                            onClick={() => handleSelectAmenity(item)}
                                            className="inline-flex items-center gap-1 rounded-full border border-[#061827]/15 bg-white px-3 py-1.5 text-xs font-medium text-[#061827] transition hover:border-[#c3a77a] hover:bg-[#f8f6f1]"
                                        >
                                            <Plus size={12} className="text-[#8b7654]" />
                                            {item}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Add Custom Amenity */}
                        <div className="mt-5 flex gap-2 border-t border-[#061827]/10 pt-4">
                            <input
                                type="text"
                                value={customAmenity}
                                onChange={(e) => setCustomAmenity(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === "Enter") {
                                        e.preventDefault();
                                        handleAddCustomAmenity();
                                    }
                                }}
                                placeholder="Add a custom amenity (optional)..."
                                className="flex-1 rounded-xl border border-[#061827]/20 px-3.5 py-2 text-sm outline-none focus:border-[#c3a77a]"
                            />
                            <button
                                type="button"
                                onClick={handleAddCustomAmenity}
                                className="inline-flex items-center gap-1 rounded-xl border border-[#061827]/20 bg-white px-4 py-2 text-xs font-semibold hover:bg-[#f8f6f1]"
                            >
                                <Plus size={14} /> Add Custom
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Section 3: Cover & Gallery */}
            {section === "media" && (
                <div className="space-y-6 rounded-2xl border border-[#061827]/10 bg-white p-6">
                    <div>
                        <h3 className="text-base font-semibold text-[#061827]">
                            Cover Hero Image
                        </h3>
                        <p className="mb-3 text-xs text-[#68727a]">
                            Displayed as the primary banner across project cards and the hero header.
                        </p>
                        <SingleMediaUploader
                            userId={userId}
                            folder="projects/covers"
                            label="Upload Cover Image"
                            value={cover}
                            onChange={setCover}
                        />
                    </div>

                    <div className="border-t border-[#061827]/10 pt-6">
                        <h3 className="text-base font-semibold text-[#061827]">
                            Project Gallery Images
                        </h3>
                        <p className="mb-3 text-xs text-[#68727a]">
                            Upload exterior renders, interiors, and architectural shots shown in the gallery section.
                        </p>
                        <MultiMediaUploader
                            userId={userId}
                            folder="projects/gallery"
                            label="Upload Gallery Photos"
                            values={gallery}
                            onChange={setGallery}
                        />
                    </div>
                </div>
            )}

            {/* Section 4: Floor Plans */}
            {section === "floor-plans" && (
                <div className="rounded-2xl border border-[#061827]/10 bg-white p-6">
                    <h3 className="text-base font-semibold text-[#061827]">
                        Floor Plans (Images or PDFs)
                    </h3>
                    <p className="mb-4 text-xs text-[#68727a]">
                        Upload floor plan sheets for Basement, Lower Ground, Ground, Apartment floors, and Penthouses. Add clear labels for each uploaded file.
                    </p>
                    <MultiMediaUploader
                        userId={userId}
                        folder="projects/floor-plans"
                        label="Upload Floor Plan Images or PDFs"
                        hint="JPG, PNG, WebP or PDF (Max 10MB each)"
                        accept="image/*,application/pdf,.pdf"
                        values={floorPlans}
                        onChange={setFloorPlans}
                    />
                </div>
            )}

            {/* Section 5: Location Map */}
            {section === "location" && (
                <div className="space-y-6 rounded-2xl border border-[#061827]/10 bg-white p-6">
                    <div>
                        <h3 className="text-base font-semibold text-[#061827]">
                            Uploaded Location Map Image
                        </h3>
                        <p className="mb-3 text-xs text-[#68727a]">
                            Upload the society/brochure location map graphic displayed on the project page.
                        </p>
                        <SingleMediaUploader
                            userId={userId}
                            folder="projects/maps"
                            label="Upload Location Map Image"
                            value={locationMap}
                            onChange={setLocationMap}
                        />
                    </div>

                    <div className="border-t border-[#061827]/10 pt-6">
                        <h3 className="text-base font-semibold text-[#061827]">
                            Live Google Map Preview
                        </h3>
                        <p className="mb-3 text-xs text-[#68727a]">
                            Automatically synced with your address:{" "}
                            <strong className="text-[#061827]">
                                {mapParts.filter((p) => p !== "Pakistan").join(", ") || "Islamabad, Pakistan"}
                            </strong>
                        </p>
                        <div className="overflow-hidden rounded-xl border border-[#061827]/15 bg-[#f4f1ea]">
                            <iframe
                                title="Project Location Map Preview"
                                src={`https://maps.google.com/maps?q=${mapQuery}&t=&z=14&ie=UTF8&iwloc=&output=embed`}
                                className="h-72 w-full border-0"
                                loading="lazy"
                            />
                        </div>
                    </div>
                </div>
            )}

            {/* Section 6: Payment Plan & Brochure PDF */}
            {section === "payment" && (
                <div className="space-y-6 rounded-2xl border border-[#061827]/10 bg-white p-6">
                    <div>
                        <h3 className="text-base font-semibold text-[#061827]">
                            Project Brochure (PDF)
                        </h3>
                        <p className="mb-3 text-xs text-[#68727a]">
                            Upload the official brochure PDF visitors can download from the project page.
                        </p>
                        <PdfFileUploader
                            userId={userId}
                            folder="projects/brochures"
                            label="Upload Brochure PDF"
                            value={brochure}
                            onChange={setBrochure}
                        />
                    </div>

                    <div className="border-t border-[#061827]/10 pt-6">
                        <label className="flex cursor-pointer items-center gap-2.5 text-sm font-semibold text-[#061827]">
                            <input
                                type="checkbox"
                                checked={hasPlan}
                                onChange={(e) => setHasPlan(e.target.checked)}
                                className="h-4 w-4 accent-[#061827]"
                            />
                            <span>Include Published Payment Plan Details</span>
                        </label>

                        {hasPlan && (
                            <div className="mt-4 grid gap-4 sm:grid-cols-2">
                                <div>
                                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#68727a]">
                                        Down Payment (%)
                                    </label>
                                    <input
                                        type="number"
                                        min={0}
                                        max={100}
                                        value={downPercent}
                                        onChange={(e) => setDownPercent(e.target.value)}
                                        className="w-full rounded-xl border border-[#061827]/20 px-3.5 py-2.5 text-sm"
                                    />
                                </div>
                                <div>
                                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#68727a]">
                                        Quarterly Installments Count
                                    </label>
                                    <input
                                        type="number"
                                        min={1}
                                        max={60}
                                        value={installmentCount}
                                        onChange={(e) => setInstallmentCount(e.target.value)}
                                        className="w-full rounded-xl border border-[#061827]/20 px-3.5 py-2.5 text-sm"
                                    />
                                </div>
                                <div className="sm:col-span-2">
                                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#68727a]">
                                        Source Label
                                    </label>
                                    <input
                                        value={planSourceLabel}
                                        onChange={(e) => setPlanSourceLabel(e.target.value)}
                                        placeholder="e.g. Developer financial plan · 2025"
                                        className="w-full rounded-xl border border-[#061827]/20 px-3.5 py-2.5 text-sm"
                                    />
                                </div>
                                <div className="sm:col-span-2">
                                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#68727a]">
                                        Price List PDF
                                    </label>
                                    <PdfFileUploader
                                        userId={userId}
                                        folder="projects/price-lists"
                                        label="Upload Price List PDF"
                                        value={planPdfUrl}
                                        onChange={setPlanPdfUrl}
                                    />
                                </div>
                                <div className="sm:col-span-2">
                                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#68727a]">
                                        Payment Plan Note
                                    </label>
                                    <textarea
                                        rows={3}
                                        data-lenis-prevent
                                        value={planNote}
                                        onChange={(e) => setPlanNote(e.target.value)}
                                        placeholder="Any disclaimers or terms regarding the published payment schedule..."
                                        className="w-full rounded-xl border border-[#061827]/20 px-3.5 py-2.5 text-sm"
                                    />
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {error}
                </div>
            )}
            {savedMsg && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
                    {savedMsg}
                </div>
            )}

            <div className="flex flex-wrap items-center justify-end gap-3 rounded-2xl border border-[#061827]/10 bg-white p-4">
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
                    disabled={busy}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#c3a77a] px-6 py-2.5 text-sm font-bold text-[#061827] shadow-sm transition hover:bg-[#d8c09a] disabled:opacity-60"
                >
                    {busy ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                    {isEditing ? "Save Project Changes" : "Create Project"}
                </button>
            </div>
        </form>
    );
}
