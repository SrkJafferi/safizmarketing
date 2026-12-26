import "server-only";
import { cache } from "react";
import { createClient, isSupabaseServerConfigured } from "@/lib/supabase/server";
import {
    developers as staticDevelopers,
    projects as staticProjects,
    propertyUnits as staticUnits,
} from "@/data/marketplace";
import type { Developer, ListingPurpose, Media, Project, PropertyUnit } from "@/types/marketplace";
import type { DeveloperRow, ProjectRow, PropertyRow } from "@/types/database";

const DEFAULT_COVER: Media = {
    src: "/images/hero-residence.jpg",
    alt: "Property on SAFIZ MARKETING",
    width: 1400,
    height: 1000,
};

function mapDeveloper(row: DeveloperRow): Developer {
    return {
        id: row.id,
        slug: row.slug,
        ownerId: row.owner_id,
        name: row.name,
        logo: row.logo ?? undefined,
        location: row.location,
        overview: row.overview,
        description: Array.isArray(row.description) ? row.description : [],
    };
}

function mapProject(row: ProjectRow): Project {
    return {
        id: row.id,
        slug: row.slug,
        developerId: row.developer_id || "safiz-marketplace",
        ownerId: row.owner_id,
        name: row.name,
        city: row.city,
        area: row.area,
        address: row.address,
        projectType: row.project_type,
        categories: Array.isArray(row.categories) ? row.categories : [],
        overview: row.overview,
        description: Array.isArray(row.description) ? row.description : [],
        cover: row.cover ?? DEFAULT_COVER,
        gallery: Array.isArray(row.gallery) ? row.gallery : [],
        floorPlans: Array.isArray(row.floor_plans) ? row.floor_plans : [],
        locationMap: row.location_map ?? undefined,
        amenities: Array.isArray(row.amenities) ? row.amenities : [],
        paymentPlan: row.payment_plan ?? undefined,
        brochure: row.brochure || "",
        featured: Boolean(row.featured),
        status: row.status,
    };
}

function mapPropertyToUnit(row: PropertyRow): PropertyUnit {
    const rawPurposes = Array.isArray(row.purposes) ? row.purposes : [row.purpose];
    const mappedPurposes: ListingPurpose[] = rawPurposes
        .map((p) => (p === "short_term_rent" || p === "rent" ? "rent" : "sale"))
        .filter((p, idx, arr) => arr.indexOf(p) === idx);

    const safeType: PropertyUnit["type"] =
        row.type === "shop" || row.type === "office" || row.type === "shop-office"
            ? row.type
            : "apartment";

    return {
        id: row.id,
        slug: row.slug,
        ownerId: row.owner_id,
        projectId: row.project_id || "standalone-listings",
        title: row.title || row.unit_number,
        unitNumber: row.unit_number || row.title || "Unit",
        category: row.category || row.property_category,
        propertyCategory: row.property_category,
        floor: row.floor || (row.property_category === "plot" ? "Plot" : "—"),
        type: safeType,
        bedrooms: row.bedrooms ?? undefined,
        bathrooms: row.bathrooms ?? undefined,
        sizeSqFt: row.size_sq_ft != null ? Number(row.size_sq_ft) : null,
        sizeValue: row.size_value != null ? Number(row.size_value) : null,
        sizeUnit: row.size_unit,
        price: Number(row.price || row.asking_price || row.rent_amount || row.nightly_rate || 0),
        purpose: mappedPurposes[0] ?? "sale",
        purposes: mappedPurposes,
        occupancyStatus: row.occupancy_status ?? undefined,
        furnished: Boolean(row.furnished),
        actualUnitMedia: Boolean(row.actual_unit_media),
        inventorySource: row.inventory_source ?? "owner",
        askingPrice: row.asking_price != null ? Number(row.asking_price) : undefined,
        rentAmount: row.rent_amount != null ? Number(row.rent_amount) : undefined,
        nightlyRate: row.nightly_rate != null ? Number(row.nightly_rate) : undefined,
        priceLabel:
            row.price_label ??
            (row.purpose === "short_term_rent"
                ? "Per Night (Airbnb)"
                : row.purpose === "rent"
                  ? "Monthly Rent"
                  : undefined),
        city: row.city,
        area: row.area,
        address: row.address,
        images: Array.isArray(row.images) && row.images.length ? row.images : undefined,
        video: row.video ?? undefined,
        videoPoster: row.video_poster ?? undefined,
        amenities: Array.isArray(row.amenities) ? row.amenities : [],
        categoryDetails: row.category_details ?? {},
        description: row.description ?? undefined,
        notes: row.notes ?? undefined,
        sourceStatus: row.source_status ?? undefined,
        downPayment: row.down_payment != null ? Number(row.down_payment) : undefined,
        installmentAmount: row.installment_amount != null ? Number(row.installment_amount) : undefined,
        installmentCount: row.installment_count ?? undefined,
        paymentFrequency: row.payment_frequency === "quarterly" ? "quarterly" : undefined,
        availability: row.availability,
        status: row.status,
        source: row.source || "",
        sourcePage: row.source_page || 1,
        featured: Boolean(row.featured),
        isStandalone: !row.project_id,
    };
}

export const getLiveDevelopers = cache(async (): Promise<Developer[]> => {
    if (!isSupabaseServerConfigured()) return staticDevelopers;
    try {
        const supabase = await createClient();
        const { data, error } = await supabase
            .from("developers")
            .select("*")
            .order("created_at", { ascending: true });
        if (error || !data || data.length === 0) return staticDevelopers;
        return (data as DeveloperRow[]).map(mapDeveloper);
    } catch {
        return staticDevelopers;
    }
});

export const getLiveProjects = cache(async (): Promise<Project[]> => {
    if (!isSupabaseServerConfigured()) return staticProjects;
    try {
        const supabase = await createClient();
        const { data, error } = await supabase
            .from("projects")
            .select("*")
            .eq("status", "published")
            .order("featured", { ascending: false })
            .order("created_at", { ascending: true });
        if (error || !data || data.length === 0) return staticProjects;
        const live = (data as ProjectRow[]).map(mapProject);
        // Editorial projects that ship with the codebase stay visible even before
        // they are mirrored into the database; a matching DB row takes precedence.
        const liveIds = new Set(live.map((project) => project.id));
        return [
            ...live,
            ...staticProjects.filter((project) => !liveIds.has(project.id)),
        ];
    } catch {
        return staticProjects;
    }
});

export const getLiveProperties = cache(async (): Promise<PropertyUnit[]> => {
    if (!isSupabaseServerConfigured()) return staticUnits;
    try {
        const supabase = await createClient();
        const { data, error } = await supabase
            .from("properties")
            .select("*")
            .eq("status", "published")
            .order("featured", { ascending: false })
            .order("created_at", { ascending: false });
        if (error || !data || data.length === 0) return staticUnits;
        return (data as PropertyRow[]).map(mapPropertyToUnit);
    } catch {
        return staticUnits;
    }
});

export const getLiveProjectBySlug = cache(async (slug: string): Promise<Project | null> => {
    const projects = await getLiveProjects();
    return projects.find((p) => p.slug === slug || p.id === slug) ?? null;
});

export const getLivePropertyBySlug = cache(async (slug: string): Promise<PropertyUnit | null> => {
    const units = await getLiveProperties();
    return (
        units.find((u) => u.slug === slug || u.id === slug) ??
        units.find((u) => u.projectId === "rahat-heights" && u.slug === slug.replace(/-rent$/, "")) ??
        null
    );
});

export const getLiveProjectUnits = cache(async (projectId: string): Promise<PropertyUnit[]> => {
    const units = await getLiveProperties();
    return units.filter((u) => u.projectId === projectId);
});

export const getLiveDeveloperBySlug = cache(async (slug: string): Promise<Developer | null> => {
    const devs = await getLiveDevelopers();
    return devs.find((d) => d.slug === slug || d.id === slug) ?? null;
});
