import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createClient } from "@supabase/supabase-js";
import { developers, projects, propertyUnits } from "../src/data/marketplace";

// Load .env.local automatically when run via tsx / node
try {
    const envPath = resolve(process.cwd(), ".env.local");
    const raw = readFileSync(envPath, "utf8");
    for (const line of raw.split(/\r?\n/)) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith("#")) continue;
        const eq = trimmed.indexOf("=");
        if (eq <= 0) continue;
        const key = trimmed.slice(0, eq).trim();
        const val = trimmed.slice(eq + 1).trim();
        if (!process.env[key]) process.env[key] = val;
    }
} catch {
    // ignore if missing
}

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceKey) {
    console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local");
    process.exit(1);
}

const supabase = createClient(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
});

async function ensureRahatUser(): Promise<string | null> {
    const email = "rahatassociates@safizmarketing.com";
    const { data: existingProfile } = await supabase
        .from("profiles")
        .select("id")
        .eq("email", email)
        .maybeSingle();

    if (existingProfile?.id) {
        console.log("Rahat Associates user already exists:", existingProfile.id);
        return existingProfile.id;
    }

    const tempPassword =
        process.env.RAHAT_INITIAL_PASSWORD || `Rahat#${Math.random().toString(36).slice(2, 10)}!`;

    const { data, error } = await supabase.auth.admin.createUser({
        email,
        password: tempPassword,
        email_confirm: true,
        user_metadata: {
            full_name: "Rahat Associates",
            role: "seller",
            company_name: "Rahat Associates — Estate & Builders",
        },
    });

    if (error) {
        console.warn("Could not create Rahat Associates user:", error.message);
        return null;
    }

    const userId = data.user.id;
    await supabase.from("profiles").update({ role: "seller", is_verified: true }).eq("id", userId);

    // Upgrade Rahat Associates to Business Plan (Rs 1,500/mo) active
    await supabase
        .from("subscriptions")
        .update({ status: "expired" })
        .eq("user_id", userId)
        .eq("status", "active");

    await supabase.from("subscriptions").insert({
        user_id: userId,
        package_id: "business",
        status: "active",
        price_pkr: 1500,
        payment_method: "manual",
        payment_notes: "Initial developer onboarding",
    });

    console.log("Created Rahat Associates user:", email, "| ID:", userId);
    console.log("Set password via RAHAT_INITIAL_PASSWORD or reset link in Supabase Auth.");
    return userId;
}

async function seed() {
    console.log("Connecting to Supabase:", url);

    const rahatOwnerId = await ensureRahatUser();

    // 1. Seed Developers
    const devRows = developers.map((d) => ({
        id: d.id,
        slug: d.slug,
        owner_id: d.id === "rahat-associates" ? rahatOwnerId : null,
        name: d.name,
        logo: d.logo ?? null,
        location: d.location,
        overview: d.overview,
        description: d.description,
    }));

    const { error: devErr } = await supabase.from("developers").upsert(devRows, { onConflict: "id" });
    if (devErr) throw new Error(`Developers seed failed: ${devErr.message}`);
    console.log(`Seeded ${devRows.length} developer(s).`);

    // 2. Seed Projects (Smart One Heights 2, Rahat Heights, Rahat Heights II)
    const projectRows = projects.map((p) => ({
        id: p.id,
        slug: p.slug,
        developer_id: p.developerId,
        owner_id: p.developerId === "rahat-associates" ? rahatOwnerId : null,
        name: p.name,
        city: p.city,
        area: p.area,
        address: p.address,
        project_type: p.projectType,
        categories: p.categories,
        overview: p.overview,
        description: p.description,
        cover: p.cover,
        gallery: p.gallery,
        floor_plans: p.floorPlans,
        location_map: p.locationMap ?? null,
        amenities: p.amenities,
        payment_plan: p.paymentPlan ?? null,
        brochure: p.brochure || null,
        featured: p.featured,
        status: "published",
    }));

    const { error: projErr } = await supabase.from("projects").upsert(projectRows, { onConflict: "id" });
    if (projErr) throw new Error(`Projects seed failed: ${projErr.message}`);
    console.log(`Seeded ${projectRows.length} project(s).`);

    // 3. Seed All Property Units
    const propRows = propertyUnits.map((u) => {
        const proj = projects.find((p) => p.id === u.projectId);
        const purposes = u.purposes ?? [u.purpose ?? "sale"];
        const category =
            u.category?.toLowerCase().includes("penthouse")
                ? "penthouse"
                : u.type === "shop" || u.type === "office" || u.type === "shop-office"
                  ? u.type
                  : "apartment";

        return {
            id: u.id,
            slug: u.slug,
            owner_id: proj?.developerId === "rahat-associates" ? rahatOwnerId : null,
            project_id: u.projectId,
            unit_number: u.unitNumber,
            title: `Unit ${u.unitNumber} · ${proj?.name ?? u.projectId}`,
            category: u.category,
            property_category: category,
            type: u.type,
            floor: u.floor,
            bedrooms: u.bedrooms ?? null,
            bathrooms: null,
            size_sq_ft: u.sizeSqFt,
            size_value: u.sizeSqFt,
            size_unit: "sqft",
            price: Number.isFinite(u.price) ? u.price : 0,
            purpose: purposes[0] ?? "sale",
            purposes,
            asking_price: u.askingPrice ?? null,
            rent_amount: u.rentAmount ?? null,
            price_label: u.priceLabel ?? null,
            city: proj?.city ?? "Islamabad",
            area: proj?.area ?? "",
            address: proj?.address ?? "",
            occupancy_status: u.occupancyStatus ?? null,
            furnished: Boolean(u.furnished),
            actual_unit_media: Boolean(u.actualUnitMedia),
            inventory_source: u.inventorySource ?? "developer",
            images: u.images ?? [],
            video: u.video ?? null,
            video_poster: u.videoPoster ?? null,
            amenities: proj?.amenities ?? [],
            category_details: {},
            notes: u.notes ?? null,
            source_status: u.sourceStatus ?? null,
            down_payment: u.downPayment ?? null,
            installment_amount: u.installmentAmount ?? null,
            installment_count: u.installmentCount ?? null,
            payment_frequency: u.paymentFrequency ?? null,
            availability: u.availability === "listed" ? "listed" : "unconfirmed",
            status: "published",
            source: u.source || null,
            source_page: u.sourcePage || 1,
            featured: u.featured,
        };
    });

    const { error: propErr } = await supabase.from("properties").upsert(propRows, { onConflict: "id" });
    if (propErr) throw new Error(`Properties seed failed: ${propErr.message}`);
    console.log(`Seeded ${propRows.length} property unit(s).`);

    console.log("Seed completed successfully!");
}

seed().catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
});
