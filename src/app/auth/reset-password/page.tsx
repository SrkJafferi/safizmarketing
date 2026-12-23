import { ResetPasswordForm } from "@/components/auth/reset-password-form";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
    title: "Reset Password",
    description: "Set a new password for your SAFIZ MARKETING account.",
    path: "/auth/reset-password",
});

export default function ResetPasswordPage() {
    return (
        <div className="min-h-screen bg-[#061827] px-6 pb-20 pt-36">
            <div className="mx-auto max-w-md rounded-2xl border border-[#c3a77a]/30 bg-white p-8 shadow-2xl">
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#8b7654]">
                    Account Security
                </p>
                <h1 className="mt-2 font-serif text-3xl text-[#061827]">
                    Set New Password
                </h1>
                <p className="mb-6 mt-1 text-sm text-[#68727a]">
                    Choose a strong password for your SAFIZ MARKETING account.
                </p>
                <ResetPasswordForm />
            </div>
        </div>
    );
}
