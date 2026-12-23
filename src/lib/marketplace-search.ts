import {
    getDeveloper,
    getProject,
    developers,
    projects,
    propertyUnits,
    unitTypeLabel,
} from "@/data/marketplace";
import type { PropertyUnit } from "@/types/marketplace";
import { isAirbnbListing, listingAmount, supportsPurpose } from "@/lib/listings";

export type SearchFilters = {
    purpose: string;
    category: string;
    q: string;
    city: string;
    type: string;
    project: string;
    developer: string;
    seller: string;
    price: string;
    floor: string;
    bedrooms: string;
    sort: string;
    area: string;
    minPrice: string;
    maxPrice: string;
    minSize: string;
    maxSize: string;
};

export const searchDefaults: SearchFilters = {
    purpose: "sale",
    category: "all",
    q: "",
    city: "all",
    type: "all",
    project: "all",
    developer: "all",
    seller: "all",
    price: "any",
    floor: "all",
    bedrooms: "all",
    sort: "featured",
    area: "all",
    minPrice: "",
    maxPrice: "",
    minSize: "",
    maxSize: "",
};

export const ALL_CATEGORIES = [
    "house",
    "apartment",
    "airbnb",
    "villa",
    "penthouse",
    "shop",
    "office",
    "shop-office",
    "plot",
    "commercial",
    "farmhouse",
    "portion",
] as const;

export function parseSearch(
    params: Record<string, string | string[] | undefined>,
    extraCities: string[] = [],
    extraAreas: string[] = [],
    extraProjects: string[] = [],
): SearchFilters {
    const result = { ...searchDefaults };
    const choices: Partial<Record<keyof SearchFilters, string[]>> = {
        purpose: ["sale", "rent", "airbnb", "all"],
        category: ["all", ...ALL_CATEGORIES],
        city: ["all", ...projects.map((p) => p.city), ...extraCities],
        type: ["all", "commercial", ...propertyUnits.map((u) => u.type)],
        project: ["all", ...projects.map((p) => p.id), ...extraProjects],
        developer: ["all", ...developers.map((d) => d.id)],
        area: ["all", ...projects.map((p) => p.area), ...extraAreas],
        price: [
            "any",
            "under-10m",
            "10m-20m",
            "20m-40m",
            "over-40m",
            "on-request",
        ],
        floor: ["all", ...propertyUnits.map((u) => u.floor)],
        bedrooms: [
            "all",
            ...propertyUnits
                .filter((u) => u.bedrooms)
                .map((u) => String(u.bedrooms)),
            "1",
            "2",
            "3",
            "4",
            "5",
            "6",
        ],
        sort: [
            "featured",
            "price-asc",
            "price-desc",
            "size-asc",
            "size-desc",
            "title-asc",
        ],
    };
    for (const key of Object.keys(result) as (keyof SearchFilters)[]) {
        const v = params[key];
        if (["minPrice", "maxPrice", "minSize", "maxSize"].includes(key)) {
            if (typeof v === "string" && /^\d+(\.\d{1,2})?$/.test(v) && Number.isFinite(Number(v)))
                result[key] = v.slice(0, 20);
        } else if (["city", "type", "project", "developer", "area", "category"].includes(key)) {
            const values = (Array.isArray(v) ? v : typeof v === "string" ? v.split("|") : [])
                .filter((value) => value !== "all" && (key === "city" || key === "area" || key === "floor" ? true : choices[key]?.includes(value)));
            if (values.length) result[key] = Array.from(new Set(values)).join("|");
        } else if (typeof v === "string" && (key === "q" || key === "floor" || key === "seller" || choices[key]?.includes(v))) {
            result[key] = v.slice(0, 100);
        }
    }
    // When user clicks a specific category link without specifying purpose, show all matching purposes
    if (result.category !== "all" && params.purpose === undefined) {
        result.purpose = result.category === "airbnb" ? "airbnb" : "all";
    }
    return result;
}

function unitMatchesCategory(u: PropertyUnit, selectedCat: string): boolean {
    if (selectedCat === "all") return true;
    const cats = selectedCat.split("|");
    return cats.some((cat) => {
        if (u.propertyCategory === cat) return true;
        if (cat === "airbnb") return isAirbnbListing(u);
        if (cat === "penthouse") return /penthouse/i.test(u.category);
        if (cat === "commercial") return u.type !== "apartment";
        if (cat === "shop" || cat === "office" || cat === "shop-office" || cat === "apartment") {
            return u.type === cat;
        }
        return false;
    });
}

export function searchUnits(
    filters: SearchFilters,
    source = propertyUnits,
): PropertyUnit[] {
    const q = filters.q.trim().toLowerCase();
    const result = source.filter((u) => {
        if (filters.purpose !== "all" && !supportsPurpose(u, filters.purpose)) return false;
        if (!unitMatchesCategory(u, filters.category)) return false;

        const pricePurpose = filters.purpose === "airbnb" ? "rent" : filters.purpose === "rent" ? "rent" : "sale";
        const amount = listingAmount(u, pricePurpose);
        const p = getProject(u.projectId) ?? {
            id: "standalone-listings",
            name: u.title || u.area || "Marketplace",
            city: u.city || "Islamabad",
            area: u.area || "",
            developerId: "owner",
        };
        const d = getDeveloper(p.developerId) ?? { id: "owner", name: "Property Owner" };
        const matches = (selected: string, value: string) =>
            selected === "all" || selected.split("|").some((item) => item.toLowerCase() === value.toLowerCase());

        if (!matches(filters.city, u.city || p.city)) return false;
        if (!matches(filters.area, u.area || p.area)) return false;
        if (
            filters.type !== "all" &&
            !filters.type
                .split("|")
                .some((type) => type === u.type || (type === "commercial" && u.type !== "apartment"))
        )
            return false;
        if (!matches(filters.project, p.id)) return false;
        if (!matches(filters.developer, d.id)) return false;
        if (filters.seller !== "all" && u.ownerId !== filters.seller) return false;
        if (filters.minPrice && amount < Number(filters.minPrice)) return false;
        if (filters.maxPrice && amount > Number(filters.maxPrice)) return false;
        if (filters.minSize && (u.sizeSqFt === null || u.sizeSqFt < Number(filters.minSize))) return false;
        if (filters.maxSize && (u.sizeSqFt === null || u.sizeSqFt > Number(filters.maxSize))) return false;
        if (filters.floor !== "all" && u.floor !== filters.floor) return false;
        if (filters.bedrooms !== "all" && String(u.bedrooms) !== filters.bedrooms) return false;
        if (filters.price === "under-10m" && amount >= 10000000) return false;
        if (filters.price === "10m-20m" && (amount < 10000000 || amount >= 20000000)) return false;
        if (filters.price === "20m-40m" && (amount < 20000000 || amount >= 40000000)) return false;
        if (filters.price === "over-40m" && amount < 40000000) return false;
        if (filters.price === "on-request") return false;

        return (
            !q ||
            [
                u.title || "",
                u.unitNumber,
                u.category,
                u.propertyCategory || "",
                u.floor,
                u.notes || "",
                unitTypeLabel(u),
                u.city || p.city,
                u.area || p.area,
                p.name,
                d.name,
            ]
                .join(" ")
                .toLowerCase()
                .includes(q)
        );
    });
    const sortPurpose = filters.purpose === "airbnb" || filters.purpose === "rent" ? "rent" : "sale";
    return result.sort((a, b) =>
        filters.sort === "price-asc"
            ? listingAmount(a, sortPurpose) - listingAmount(b, sortPurpose)
            : filters.sort === "price-desc"
              ? listingAmount(b, sortPurpose) - listingAmount(a, sortPurpose)
              : filters.sort === "size-asc"
                ? (a.sizeSqFt ?? Infinity) - (b.sizeSqFt ?? Infinity)
                : filters.sort === "size-desc"
                  ? (b.sizeSqFt ?? -Infinity) - (a.sizeSqFt ?? -Infinity)
                  : filters.sort === "title-asc"
                    ? (a.title || a.unitNumber).localeCompare(b.title || b.unitNumber)
                    : Number(b.featured) - Number(a.featured),
    );
}
