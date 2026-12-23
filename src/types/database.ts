import type { Media } from "@/types/marketplace";

export type UserRole = "buyer" | "seller" | "admin";

export type ProfileRow = {
    id: string;
    email: string;
    full_name: string;
    phone: string | null;
    role: UserRole;
    company_name: string | null;
    bio: string | null;
    avatar_url: string | null;
    is_verified: boolean;
    created_at: string;
    updated_at: string;
};

export type PackageRow = {
    id: string;
    name: string;
    tagline: string;
    price_pkr: number;
    billing_cycle: "free" | "monthly" | "yearly";
    max_listings: number;
    featured_listings: number;
    allow_video: boolean;
    allow_floor_plans: boolean;
    allow_projects: boolean;
    priority_support: boolean;
    features: string[];
    is_popular: boolean;
    sort_order: number;
};

export type SubscriptionRow = {
    id: string;
    user_id: string;
    package_id: string;
    status: "active" | "pending_payment" | "cancelled" | "expired";
    price_pkr: number;
    payment_method: "free" | "bank_transfer" | "jazzcash" | "easypaisa" | "manual";
    payment_reference: string | null;
    payment_notes: string | null;
    starts_at: string;
    expires_at: string | null;
    approved_by: string | null;
    approved_at: string | null;
    created_at: string;
    updated_at: string;
};

export type DeveloperRow = {
    id: string;
    slug: string;
    owner_id: string | null;
    name: string;
    logo: Media | null;
    location: string;
    overview: string;
    description: string[];
    website: string | null;
    phone: string | null;
    email: string | null;
    created_at: string;
    updated_at: string;
};

export type ProjectRow = {
    id: string;
    slug: string;
    developer_id: string | null;
    owner_id: string | null;
    name: string;
    city: string;
    area: string;
    address: string;
    project_type: string;
    categories: string[];
    overview: string;
    description: string[];
    cover: Media | null;
    gallery: Media[];
    floor_plans: Media[];
    location_map: Media | null;
    amenities: string[];
    payment_plan: {
        downPercent: number;
        count: number;
        frequency: "quarterly";
        source: string;
        sourceLabel: string;
        note?: string;
    } | null;
    brochure: string | null;
    featured: boolean;
    status: "draft" | "pending" | "published" | "archived";
    created_at: string;
    updated_at: string;
};

export type PropertyRow = {
    id: string;
    slug: string;
    owner_id: string | null;
    project_id: string | null;
    unit_number: string;
    title: string;
    category: string;
    property_category: string;
    type: string;
    floor: string;
    bedrooms: number | null;
    bathrooms: number | null;
    size_sq_ft: number | null;
    size_value: number | null;
    size_unit: "sqft" | "marla" | "kanal" | "sqyd";
    price: number;
    purpose: "sale" | "rent" | "short_term_rent";
    purposes: string[];
    asking_price: number | null;
    rent_amount: number | null;
    nightly_rate: number | null;
    price_label: string | null;
    city: string;
    area: string;
    address: string;
    occupancy_status: "vacant" | "rented-out" | null;
    furnished: boolean;
    actual_unit_media: boolean;
    inventory_source: "developer" | "resale" | "owner" | null;
    images: Media[];
    video: string | null;
    video_poster: string | null;
    amenities: string[];
    category_details: Record<string, unknown>;
    description: string | null;
    notes: string | null;
    source_status: string | null;
    down_payment: number | null;
    installment_amount: number | null;
    installment_count: number | null;
    payment_frequency: string | null;
    availability: "unconfirmed" | "listed" | "sold" | "rented";
    status: "draft" | "pending" | "published" | "rejected" | "archived";
    source: string | null;
    source_page: number;
    featured: boolean;
    views_count: number;
    created_at: string;
    updated_at: string;
};

export type ConversationRow = {
    id: string;
    property_id: string | null;
    project_id: string | null;
    buyer_id: string;
    seller_id: string | null;
    subject: string;
    status: "open" | "closed" | "archived";
    last_message_at: string;
    created_at: string;
    updated_at: string;
};

export type MessageRow = {
    id: string;
    conversation_id: string;
    sender_id: string;
    body: string;
    read_at: string | null;
    created_at: string;
};

export type FavoriteRow = {
    id: string;
    user_id: string;
    property_id: string | null;
    project_id: string | null;
    created_at: string;
};
