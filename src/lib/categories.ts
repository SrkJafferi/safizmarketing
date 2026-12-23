export type PropertyCategory =
    | "house"
    | "apartment"
    | "airbnb"
    | "villa"
    | "penthouse"
    | "shop"
    | "office"
    | "shop-office"
    | "plot"
    | "commercial"
    | "farmhouse"
    | "portion";

export type SizeUnit = "sqft" | "marla" | "kanal" | "sqyd";

export type CategoryFieldConfig = {
    key: string;
    label: string;
    type: "text" | "number" | "select" | "boolean" | "textarea";
    placeholder?: string;
    options?: { value: string; label: string }[];
    unit?: string;
    group?: "core" | "details";
};

export type CategoryMeta = {
    id: PropertyCategory;
    label: string;
    shortLabel: string;
    description: string;
    defaultUnitType: "shop" | "office" | "shop-office" | "apartment";
    defaultSizeUnit: SizeUnit;
    allowedPurposes: ("sale" | "rent" | "short_term_rent")[];
    hasBedrooms: boolean;
    hasBathrooms: boolean;
    hasFloor: boolean;
    hasProjectLink: boolean;
    amenities: string[];
    fields: CategoryFieldConfig[];
};

export const PROPERTY_CATEGORIES: CategoryMeta[] = [
    {
        id: "house",
        label: "House",
        shortLabel: "House",
        description: "Independent residential houses, bungalows & modern homes",
        defaultUnitType: "apartment",
        defaultSizeUnit: "marla",
        allowedPurposes: ["sale", "rent"],
        hasBedrooms: true,
        hasBathrooms: true,
        hasFloor: false,
        hasProjectLink: false,
        amenities: [
            "Drawing & Dining",
            "TV Lounge",
            "Modern Kitchen",
            "Servant Quarter",
            "Car Porch / Garage",
            "Lawn / Garden",
            "Solar Ready",
            "CCTV Security",
            "Bore Water",
            "Gas & Electricity",
        ],
        fields: [
            { key: "stories", label: "Floors / Stories", type: "select", options: [{ value: "Single Story", label: "Single Story" }, { value: "Double Story", label: "Double Story" }, { value: "Triple Story", label: "Triple Story" }, { value: "Basement + 2", label: "Basement + 2 Floors" }] },
            { key: "kitchens", label: "Kitchens", type: "number", placeholder: "e.g. 2" },
            { key: "parking_spaces", label: "Car Parking Spaces", type: "number", placeholder: "e.g. 2" },
            { key: "year_built", label: "Year Built / Condition", type: "text", placeholder: "e.g. 2025 / Brand New" },
            { key: "corner_house", label: "Corner Plot House", type: "boolean" },
            { key: "servant_quarter", label: "Servant Quarter", type: "boolean" },
        ],
    },
    {
        id: "apartment",
        label: "Apartment / Flat",
        shortLabel: "Apartment",
        description: "1, 2, 3+ bedroom flats & project units",
        defaultUnitType: "apartment",
        defaultSizeUnit: "sqft",
        allowedPurposes: ["sale", "rent", "short_term_rent"],
        hasBedrooms: true,
        hasBathrooms: true,
        hasFloor: true,
        hasProjectLink: true,
        amenities: [
            "Elevator Access",
            "Backup Generator",
            "Reserved Parking",
            "24/7 Security & CCTV",
            "Gymnasium",
            "Balcony / Terrace",
            "Rooftop Access",
            "Smart Card Access",
            "Reception Lobby",
            "Fire Safety",
        ],
        fields: [
            { key: "unit_number", label: "Unit / Flat Number", type: "text", placeholder: "e.g. 301" },
            { key: "balconies", label: "Balconies", type: "number", placeholder: "e.g. 2" },
            { key: "view", label: "View / Facing", type: "text", placeholder: "e.g. Margalla View / Park Facing" },
            { key: "service_charges", label: "Monthly Maintenance (PKR)", type: "number", placeholder: "e.g. 8000" },
            { key: "furnished", label: "Furnished", type: "boolean" },
            { key: "occupancy_status", label: "Occupancy Status", type: "select", options: [{ value: "vacant", label: "Vacant (Ready)" }, { value: "rented-out", label: "Currently Rented Out" }] },
        ],
    },
    {
        id: "airbnb",
        label: "Airbnb / Short-Term Rent",
        shortLabel: "Airbnb",
        description: "Furnished daily, weekly & short-stay apartments, rooms & villas",
        defaultUnitType: "apartment",
        defaultSizeUnit: "sqft",
        allowedPurposes: ["short_term_rent", "rent"],
        hasBedrooms: true,
        hasBathrooms: true,
        hasFloor: true,
        hasProjectLink: true,
        amenities: [
            "High-Speed WiFi",
            "Air Conditioning & Heating",
            "Self Check-in (Smart Lock)",
            "Equipped Kitchen",
            "Smart TV / Netflix",
            "Fresh Towels & Linen",
            "Dedicated Workspace",
            "Free Parking",
            "24/7 Backup Power",
            "Washing Machine",
        ],
        fields: [
            { key: "nightly_rate", label: "Nightly Rate (PKR)", type: "number", placeholder: "e.g. 12000" },
            { key: "weekly_rate", label: "Weekly Rate (PKR)", type: "number", placeholder: "e.g. 75000" },
            { key: "max_guests", label: "Maximum Guests", type: "number", placeholder: "e.g. 4" },
            { key: "min_nights", label: "Minimum Nights Stay", type: "number", placeholder: "e.g. 2" },
            { key: "checkin_time", label: "Check-in Time", type: "text", placeholder: "e.g. 2:00 PM" },
            { key: "checkout_time", label: "Check-out Time", type: "text", placeholder: "e.g. 12:00 PM" },
            { key: "cleaning_fee", label: "Cleaning Fee (PKR)", type: "number", placeholder: "e.g. 2000" },
            { key: "family_only", label: "Families Only", type: "boolean" },
            { key: "house_rules", label: "House Rules / Check-in Notes", type: "textarea", placeholder: "No smoking indoors, valid CNIC/Passport required..." },
        ],
    },
    {
        id: "villa",
        label: "Luxury Villa",
        shortLabel: "Villa",
        description: "Designer villas, gated residences & signature estates",
        defaultUnitType: "apartment",
        defaultSizeUnit: "kanal",
        allowedPurposes: ["sale", "rent", "short_term_rent"],
        hasBedrooms: true,
        hasBathrooms: true,
        hasFloor: false,
        hasProjectLink: true,
        amenities: [
            "Private Swimming Pool",
            "Landscaped Lawn",
            "Home Theater",
            "Smart Home Automation",
            "Solar Energy System",
            "Servant Quarters",
            "Multiple Car Garage",
            "BBQ Terrace",
            "Gym & Sauna",
            "Gated Security",
        ],
        fields: [
            { key: "stories", label: "Stories / Levels", type: "text", placeholder: "e.g. Triple Level" },
            { key: "covered_area", label: "Covered Area (Sq.Ft)", type: "number", placeholder: "e.g. 6500" },
            { key: "parking_spaces", label: "Garage Capacity (Cars)", type: "number", placeholder: "e.g. 4" },
            { key: "swimming_pool", label: "Private Swimming Pool", type: "boolean" },
            { key: "smart_home", label: "Smart Home Features", type: "boolean" },
            { key: "furnished", label: "Fully Furnished", type: "boolean" },
        ],
    },
    {
        id: "penthouse",
        label: "Penthouse",
        shortLabel: "Penthouse",
        description: "Skyline penthouses with private terraces & panoramic views",
        defaultUnitType: "apartment",
        defaultSizeUnit: "sqft",
        allowedPurposes: ["sale", "rent", "short_term_rent"],
        hasBedrooms: true,
        hasBathrooms: true,
        hasFloor: true,
        hasProjectLink: true,
        amenities: [
            "Private Rooftop Terrace",
            "Panoramic City / Hill View",
            "Private Elevator",
            "Double-Height Ceiling",
            "Jacuzzi / Plunge Pool",
            "BBQ Lounge",
            "Maid Room",
            "Smart Access",
            "Dedicated Covered Parking",
            "Backup Power",
        ],
        fields: [
            { key: "unit_number", label: "Penthouse Number", type: "text", placeholder: "e.g. P-01" },
            { key: "terrace_area", label: "Terrace / Rooftop Area (Sq.Ft)", type: "number", placeholder: "e.g. 1200" },
            { key: "view", label: "View", type: "text", placeholder: "e.g. 360° Margalla Hills View" },
            { key: "private_elevator", label: "Private Elevator Access", type: "boolean" },
            { key: "furnished", label: "Furnished", type: "boolean" },
        ],
    },
    {
        id: "shop",
        label: "Shop / Retail",
        shortLabel: "Shop",
        description: "Commercial retail shops, showrooms & mall units",
        defaultUnitType: "shop",
        defaultSizeUnit: "sqft",
        allowedPurposes: ["sale", "rent"],
        hasBedrooms: false,
        hasBathrooms: true,
        hasFloor: true,
        hasProjectLink: true,
        amenities: [
            "Main Boulevard Front",
            "Glass Frontage",
            "Customer Parking",
            "CCTV Surveillance",
            "Backup Generator",
            "Commercial Washroom",
            "Elevator Access",
            "Fire Safety System",
            "Mezzanine Potential",
        ],
        fields: [
            { key: "unit_number", label: "Shop Number", type: "text", placeholder: "e.g. G-05" },
            { key: "frontage_ft", label: "Frontage Width (ft)", type: "number", placeholder: "e.g. 18" },
            { key: "ceiling_height", label: "Ceiling Height (ft)", type: "number", placeholder: "e.g. 14" },
            { key: "corner_shop", label: "Corner Shop", type: "boolean" },
            { key: "has_mezzanine", label: "Mezzanine Included", type: "boolean" },
            { key: "occupancy_status", label: "Occupancy Status", type: "select", options: [{ value: "vacant", label: "Vacant" }, { value: "rented-out", label: "Rented Out (Income)" }] },
        ],
    },
    {
        id: "office",
        label: "Office Space",
        shortLabel: "Office",
        description: "Corporate offices, IT suites & executive floors",
        defaultUnitType: "office",
        defaultSizeUnit: "sqft",
        allowedPurposes: ["sale", "rent"],
        hasBedrooms: false,
        hasBathrooms: true,
        hasFloor: true,
        hasProjectLink: true,
        amenities: [
            "High-Speed Fiber Ready",
            "Central AC / Heating",
            "24/7 Power Backup",
            "Passenger & Cargo Lifts",
            "Executive Reception",
            "Conference Room Access",
            "Dedicated Parking",
            "Attached Pantry & Washroom",
            "Security & CCTV",
        ],
        fields: [
            { key: "unit_number", label: "Office Number", type: "text", placeholder: "e.g. M-02" },
            { key: "cabins", label: "Private Cabins / Rooms", type: "number", placeholder: "e.g. 3" },
            { key: "workstations", label: "Seating Capacity", type: "number", placeholder: "e.g. 15" },
            { key: "furnished", label: "Furnished / Partitioned", type: "boolean" },
            { key: "service_charges", label: "Monthly Maintenance (PKR)", type: "number", placeholder: "e.g. 12000" },
        ],
    },
    {
        id: "shop-office",
        label: "Shop / Office (Dual Use)",
        shortLabel: "Shop/Office",
        description: "Flexible commercial spaces suited for retail or offices",
        defaultUnitType: "shop-office",
        defaultSizeUnit: "sqft",
        allowedPurposes: ["sale", "rent"],
        hasBedrooms: false,
        hasBathrooms: true,
        hasFloor: true,
        hasProjectLink: true,
        amenities: [
            "Flexible Floor Plan",
            "Glass Frontage",
            "Parking Available",
            "Backup Power",
            "Security & CCTV",
            "Commercial Washroom",
        ],
        fields: [
            { key: "unit_number", label: "Unit Number", type: "text", placeholder: "e.g. G-03" },
            { key: "frontage_ft", label: "Frontage Width (ft)", type: "number", placeholder: "e.g. 16" },
            { key: "occupancy_status", label: "Occupancy Status", type: "select", options: [{ value: "vacant", label: "Vacant" }, { value: "rented-out", label: "Rented Out" }] },
        ],
    },
    {
        id: "plot",
        label: "Plot / Land",
        shortLabel: "Plot",
        description: "Residential & commercial plots, files & development land",
        defaultUnitType: "shop",
        defaultSizeUnit: "marla",
        allowedPurposes: ["sale"],
        hasBedrooms: false,
        hasBathrooms: false,
        hasFloor: false,
        hasProjectLink: false,
        amenities: [
            "Possession Available",
            "Corner Plot",
            "Park Facing",
            "Main Boulevard",
            "All Dues Clear",
            "Electricity Available",
            "Water & Sewerage",
            "Gas Available",
            "Boundary Wall",
        ],
        fields: [
            { key: "plot_type", label: "Plot Usage", type: "select", options: [{ value: "residential", label: "Residential Plot" }, { value: "commercial", label: "Commercial Plot" }, { value: "agricultural", label: "Agricultural Land" }, { value: "industrial", label: "Industrial Plot" }] },
            { key: "plot_number", label: "Plot / Street Number", type: "text", placeholder: "e.g. Plot 42, Street 8" },
            { key: "dimensions", label: "Dimensions (ft)", type: "text", placeholder: "e.g. 35 x 70" },
            { key: "block_sector", label: "Sector / Block / Phase", type: "text", placeholder: "e.g. Sector C" },
            { key: "possession", label: "Possession Available", type: "boolean" },
            { key: "corner_plot", label: "Corner Plot", type: "boolean" },
            { key: "park_facing", label: "Park Facing", type: "boolean" },
            { key: "main_boulevard", label: "Main Boulevard", type: "boolean" },
        ],
    },
    {
        id: "commercial",
        label: "Commercial Building / Plaza",
        shortLabel: "Commercial",
        description: "Full plazas, warehouses, showrooms & commercial buildings",
        defaultUnitType: "shop",
        defaultSizeUnit: "marla",
        allowedPurposes: ["sale", "rent"],
        hasBedrooms: false,
        hasBathrooms: true,
        hasFloor: false,
        hasProjectLink: false,
        amenities: [
            "Basement Parking",
            "Elevator Installed",
            "Rental Income Active",
            "Main Road Facing",
            "Heavy Generator",
            "Fire Alarm System",
            "Security Room",
        ],
        fields: [
            { key: "total_floors", label: "Total Floors", type: "number", placeholder: "e.g. 5" },
            { key: "current_rental_income", label: "Current Monthly Rental (PKR)", type: "number", placeholder: "e.g. 850000" },
            { key: "covered_area", label: "Total Covered Area (Sq.Ft)", type: "number", placeholder: "e.g. 12000" },
            { key: "elevator", label: "Elevator Installed", type: "boolean" },
        ],
    },
    {
        id: "farmhouse",
        label: "Farmhouse",
        shortLabel: "Farmhouse",
        description: "Weekend farmhouses, retreats & countryside estates",
        defaultUnitType: "apartment",
        defaultSizeUnit: "kanal",
        allowedPurposes: ["sale", "rent", "short_term_rent"],
        hasBedrooms: true,
        hasBathrooms: true,
        hasFloor: false,
        hasProjectLink: false,
        amenities: [
            "Swimming Pool",
            "Huge Lawn & Orchard",
            "BBQ & Gazebo Area",
            "Servant Rooms",
            "Boundary Wall",
            "Bore Water & Solar",
            "Parking for 10+ Cars",
            "Event / Gathering Space",
        ],
        fields: [
            { key: "nightly_rate", label: "Per Night Booking Rate (PKR)", type: "number", placeholder: "e.g. 35000" },
            { key: "swimming_pool", label: "Swimming Pool", type: "boolean" },
            { key: "event_allowed", label: "Events / Gatherings Allowed", type: "boolean" },
            { key: "furnished", label: "Furnished", type: "boolean" },
        ],
    },
    {
        id: "portion",
        label: "Portion (Upper / Lower)",
        shortLabel: "Portion",
        description: "Separate entrance upper or lower house portions",
        defaultUnitType: "apartment",
        defaultSizeUnit: "marla",
        allowedPurposes: ["sale", "rent"],
        hasBedrooms: true,
        hasBathrooms: true,
        hasFloor: false,
        hasProjectLink: false,
        amenities: [
            "Separate Gate / Entrance",
            "Separate Electricity Meter",
            "Separate Gas Meter",
            "Car Parking",
            "Balcony / Terrace",
            "Modern Kitchen",
        ],
        fields: [
            { key: "portion_level", label: "Portion Level", type: "select", options: [{ value: "upper", label: "Upper Portion" }, { value: "lower", label: "Lower Portion" }, { value: "basement", label: "Basement" }] },
            { key: "separate_meters", label: "Separate Utility Meters", type: "boolean" },
            { key: "furnished", label: "Furnished", type: "boolean" },
        ],
    },
];

export function getCategoryMeta(category: string): CategoryMeta {
    return (
        PROPERTY_CATEGORIES.find((c) => c.id === category) ??
        PROPERTY_CATEGORIES.find((c) => c.id === "apartment")!
    );
}

export function convertToSqFt(value: number, unit: SizeUnit): number {
    if (!Number.isFinite(value) || value <= 0) return 0;
    switch (unit) {
        case "marla":
            return Math.round(value * 272.25);
        case "kanal":
            return Math.round(value * 5445);
        case "sqyd":
            return Math.round(value * 9);
        default:
            return Math.round(value);
    }
}

export function slugify(text: string): string {
    return text
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 80);
}
