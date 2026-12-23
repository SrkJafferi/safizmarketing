"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { WhatsappFloat } from "@/components/layout/whatsapp-float";
import { isPortalPath } from "@/components/layout/site-smooth-scroll";

export function PublicChromeShell({ children }: { children: ReactNode }) {
    const pathname = usePathname();
    const inPortal = isPortalPath(pathname);

    if (inPortal) {
        return <>{children}</>;
    }

    return (
        <>
            <SiteHeader />
            <main id="main" className="flex-1">
                {children}
            </main>
            <SiteFooter />
            <WhatsappFloat />
        </>
    );
}
