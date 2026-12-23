import { MarketplaceHome } from "@/components/marketplace/home";
import { getLiveProjects, getLiveProperties } from "@/lib/db/marketplace";

export const dynamic = "force-dynamic";

export default async function HomePage() {
    const [liveProjects, liveProperties] = await Promise.all([
        getLiveProjects(),
        getLiveProperties(),
    ]);

    return (
        <MarketplaceHome
            liveProjects={liveProjects}
            liveProperties={liveProperties}
        />
    );
}
