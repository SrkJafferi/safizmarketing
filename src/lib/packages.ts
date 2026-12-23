export type PackagePlan = {
    id: "basic" | "pro" | "business";
    name: string;
    tagline: string;
    pricePkr: number;
    billingCycle: "free" | "monthly";
    maxListings: number;
    featuredListings: number;
    allowVideo: boolean;
    allowFloorPlans: boolean;
    allowProjects: boolean;
    prioritySupport: boolean;
    isPopular: boolean;
    features: string[];
};

export const PACKAGES: PackagePlan[] = [
    {
        id: "basic",
        name: "Free Basic",
        tagline: "A great starting point for individual property owners",
        pricePkr: 0,
        billingCycle: "free",
        maxListings: 3,
        featuredListings: 0,
        allowVideo: false,
        allowFloorPlans: false,
        allowProjects: false,
        prioritySupport: false,
        isPopular: false,
        features: [
            "Up to 3 active property listings",
            "Up to 5 photos per property",
            "Buyer direct messaging",
            "Standard search visibility",
            "Seller dashboard access",
        ],
    },
    {
        id: "pro",
        name: "Pro",
        tagline: "Our most popular plan for active sellers & agents",
        pricePkr: 1000,
        billingCycle: "monthly",
        maxListings: 15,
        featuredListings: 3,
        allowVideo: true,
        allowFloorPlans: true,
        allowProjects: false,
        prioritySupport: true,
        isPopular: true,
        features: [
            "Up to 15 active property listings",
            "3 featured listings on homepage & search",
            "Unlimited photos + video tour link",
            "Floor plan uploads",
            "Verified Pro seller badge",
            "Priority email & WhatsApp support",
            "Listing analytics & views count",
        ],
    },
    {
        id: "business",
        name: "Business",
        tagline: "Complete suite for developers, agencies & Airbnb portfolios",
        pricePkr: 1500,
        billingCycle: "monthly",
        maxListings: 100,
        featuredListings: 15,
        allowVideo: true,
        allowFloorPlans: true,
        allowProjects: true,
        prioritySupport: true,
        isPopular: false,
        features: [
            "Up to 100 active property listings",
            "15 featured listings across marketplace",
            "Dedicated Project pages (like Rahat Heights)",
            "Developer profile page & brochure PDF",
            "Video tours, floor plans & galleries",
            "Verified Business badge",
            "Dedicated account support & lead alerts",
        ],
    },
];

export function getPackagePlan(id?: string | null): PackagePlan {
    return PACKAGES.find((p) => p.id === id) ?? PACKAGES[0];
}
