import { getCurrentUser } from "@/lib/auth";
import { MessagingInbox } from "@/components/portal/messaging-inbox";

export const dynamic = "force-dynamic";

export default async function AdminMessagesPage() {
    const user = await getCurrentUser();
    return (
        <div className="space-y-4">
            <div>
                <h2 className="text-2xl font-semibold text-[#061827]">All Buyer–Seller Messages</h2>
                <p className="text-sm text-[#68727a]">
                    Monitor and participate in every buyer–seller conversation across the platform.
                </p>
            </div>
            <MessagingInbox
                scope="admin"
                currentUserId={user!.id}
                emptyText="No buyer–seller messages yet."
            />
        </div>
    );
}
