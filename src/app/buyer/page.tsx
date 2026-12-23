import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/auth";
import { BuyerFavoritesClient } from "@/components/portal/buyer-favorites-client";
import { pageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";
export const metadata = pageMetadata({
    title: "Saved Favourites",
    description: "View your saved favourite properties and projects on SAFIZ MARKETING.",
    path: "/buyer",
});

export default async function BuyerFavoritesPage() {
    const user = (await getCurrentUser())!;
    const supabase = await createClient();
    const { data: favorites } = await supabase
        .from("favorites")
        .select("id, property_id, project_id, properties(*), projects(*)")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

    return (
        <div className="space-y-4">
            <div>
                <h2 className="text-2xl font-semibold text-[#061827]">Saved Favourites</h2>
                <p className="text-sm text-[#68727a]">
                    Properties and projects you saved while exploring SAFIZ MARKETING.
                </p>
            </div>
            <BuyerFavoritesClient initialFavorites={(favorites ?? []) as never[]} />
        </div>
    );
}
