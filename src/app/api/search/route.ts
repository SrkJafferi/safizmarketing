import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { requireApiUser } from "@/lib/auth";

export async function GET(request: Request) {
    const auth = await requireApiUser();
    if ("error" in auth) return auth.error;
    const { user, profile } = auth;
    const isAdmin = profile?.role === "admin";

    const { searchParams } = new URL(request.url);
    const q = (searchParams.get("q") || "").trim();
    if (q.length < 2) {
        return NextResponse.json({ properties: [], projects: [], users: [] });
    }

    const pattern = `%${q.replace(/[%_]/g, "")}%`;
    const supabase = await createClient();

    let propsQuery = supabase
        .from("properties")
        .select("id, slug, title, unit_number, city, area, property_category, price")
        .or(`title.ilike.${pattern},unit_number.ilike.${pattern},city.ilike.${pattern},area.ilike.${pattern},property_category.ilike.${pattern}`)
        .limit(6);

    if (!isAdmin) {
        propsQuery = propsQuery.or(`owner_id.eq.${user.id},status.eq.published`);
    }

    const projectsQuery = supabase
        .from("projects")
        .select("id, slug, name, city, area")
        .or(`name.ilike.${pattern},city.ilike.${pattern},area.ilike.${pattern}`)
        .limit(5);

    const [propsRes, projectsRes, usersRes] = await Promise.all([
        propsQuery,
        projectsQuery,
        isAdmin
            ? supabase
                  .from("profiles")
                  .select("id, full_name, email, role, company_name")
                  .or(`full_name.ilike.${pattern},email.ilike.${pattern},company_name.ilike.${pattern}`)
                  .limit(5)
            : Promise.resolve({ data: [] }),
    ]);

    return NextResponse.json({
        properties: propsRes.data ?? [],
        projects: projectsRes.data ?? [],
        users: usersRes.data ?? [],
    });
}
