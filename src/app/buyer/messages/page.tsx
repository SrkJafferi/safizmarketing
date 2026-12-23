import { getCurrentUser } from "@/lib/auth";
import { MessagingInbox } from "@/components/portal/messaging-inbox";

export const dynamic = "force-dynamic";

export default async function BuyerMessagesPage() {
    const user = (await getCurrentUser())!;
    return (
        <div className="space-y-4">
            <div>
                <h2 className="text-2xl font-semibold text-[#061827]">My Messages</h2>
                <p className="text-sm text-[#68727a]">
                    Continue your conversations with sellers and developers.
                </p>
            </div>
            <MessagingInbox
                scope="buyer"
                currentUserId={user.id}
                emptyText="You have not messaged any sellers yet. Click Message Seller on any property page to start a conversation."
            />
        </div>
    );
}
