import { getCurrentUser } from "@/lib/auth";
import { MessagingInbox } from "@/components/portal/messaging-inbox";

export const dynamic = "force-dynamic";

export default async function DashboardMessagesPage() {
    const user = (await getCurrentUser())!;
    return (
        <div className="space-y-4">
            <div>
                <h2 className="text-2xl font-semibold text-[#061827]">Buyer Messages</h2>
                <p className="text-sm text-[#68727a]">
                    Respond directly to buyers interested in your listed properties or projects.
                </p>
            </div>
            <MessagingInbox
                scope="seller"
                currentUserId={user.id}
                emptyText="Buyer messages will appear here."
            />
        </div>
    );
}
