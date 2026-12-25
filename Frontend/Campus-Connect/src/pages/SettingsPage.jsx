import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Trash2 } from "lucide-react";
import { getProfileRoute } from "../constants/routes";
import useAuth from "../hooks/useAuth";
import Button from "../components/ui/Button";
import ChangePasswordForm from "../features/profile/ChangePasswordForm";
import DeleteAccountModal from "../features/profile/DeleteAccountModal";
import EditProfileForm from "../features/profile/EditProfileForm";

function SettingsPage() {
    const { user } = useAuth();
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);

    return (
        <div className="mx-auto w-full max-w-3xl px-6 lg:px-8 py-8 space-y-6">
            <div className="flex items-center justify-between gap-4 border-b border-slate-200 pb-5">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                        Account Settings
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Manage your profile details, password, and account.
                    </p>
                </div>

                {user?._id && (
                    <Link
                        to={getProfileRoute(user._id)}
                        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        <span>View Profile</span>
                    </Link>
                )}
            </div>

            <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
                <div>
                    <h2 className="text-base font-semibold text-slate-900">
                        Profile Information
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                        Update your display name, branch, or avatar photo.
                    </p>
                </div>
                <EditProfileForm key={user?._id || "profile"} />
            </section>

            <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
                <div>
                    <h2 className="text-base font-semibold text-slate-900">
                        Change Password
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                        Choose a strong password with at least 6 characters.
                    </p>
                </div>
                <ChangePasswordForm />
            </section>

            <section className="rounded-xl border border-red-200 bg-red-50/40 p-6 space-y-4">
                <div className="flex items-center justify-between gap-6">
                    <div>
                        <h2 className="text-base font-semibold text-red-700">
                            Danger Zone
                        </h2>
                        <p className="text-xs text-red-600/90 mt-0.5">
                            Permanently delete your account and all your Campus Connect content.
                        </p>
                    </div>

                    <Button
                        onClick={() => setDeleteModalOpen(true)}
                        bgColor="bg-red-600 hover:bg-red-700"
                        className="shrink-0"
                    >
                        <Trash2 className="h-4 w-4" />
                        <span>Delete Account</span>
                    </Button>
                </div>
            </section>

            <DeleteAccountModal
                isOpen={deleteModalOpen}
                onClose={() => setDeleteModalOpen(false)}
            />
        </div>
    );
}

export default SettingsPage;
