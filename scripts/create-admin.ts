import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createClient } from "@supabase/supabase-js";

// Load .env.local automatically when run via tsx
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

async function main() {
    const email = "admin@safizmarketing.com";
    const desiredPassword = process.env.ADMIN_INITIAL_PASSWORD || `SafizAdmin#${Math.random().toString(36).slice(2, 8)}!`;

    const { data: existingProfile } = await supabase
        .from("profiles")
        .select("id, email, role, is_verified")
        .eq("email", email)
        .maybeSingle();

    let userId: string;
    let created = false;

    if (existingProfile?.id) {
        userId = existingProfile.id;
        console.log("Found existing profile:", existingProfile);
    } else {
        const { data: listData } = await supabase.auth.admin.listUsers();
        const existingAuth = listData?.users?.find((u) => u.email?.toLowerCase() === email.toLowerCase());

        if (existingAuth) {
            userId = existingAuth.id;
            console.log("Found existing auth user:", userId);
        } else {
            const { data, error } = await supabase.auth.admin.createUser({
                email,
                password: desiredPassword,
                email_confirm: true,
                user_metadata: {
                    full_name: "SAFIZ Admin",
                    role: "seller",
                    company_name: "SAFIZ MARKETING",
                },
            });

            if (error) {
                console.error("Failed to create auth user:", error.message);
                process.exit(1);
            }
            userId = data.user.id;
            created = true;
            console.log("Created auth user:", email, "| ID:", userId);
        }
    }

    const { error: upsertErr } = await supabase.from("profiles").upsert(
        {
            id: userId,
            email,
            full_name: "SAFIZ Admin",
            role: "admin",
            company_name: "SAFIZ MARKETING",
            is_verified: true,
        },
        { onConflict: "id" },
    );

    if (upsertErr) {
        console.error("Failed to update profile role to admin:", upsertErr.message);
        process.exit(1);
    }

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
        payment_notes: "Admin account",
    });

    const { data: verify } = await supabase
        .from("profiles")
        .select("id, email, full_name, role, is_verified")
        .eq("id", userId)
        .single();

    console.log("VERIFIED_ADMIN_PROFILE:", JSON.stringify(verify));
    if (created) {
        console.log("TEMP_PASSWORD:", desiredPassword);
    } else {
        console.log("EXISTING_USER_UPDATED: Existing password kept unchanged.");
    }
}

main().catch((err) => {
    console.error("Error:", err);
    process.exit(1);
});
