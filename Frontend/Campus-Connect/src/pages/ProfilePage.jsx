import { Link, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { ROUTES } from "../constants/routes";
import ErrorMessage from "../components/common/ErrorMessage";
import Spinner from "../components/common/Spinner";
import ActivityTabs from "../features/profile/ActivityTabs";
import ProfileHeader from "../features/profile/ProfileHeader";
import ProfileStats from "../features/profile/ProfileStats";
import { useUserProfile } from "../features/profile/useProfile";

function ProfilePage() {
    const { id } = useParams();
    const { data, isLoading, isError, error } = useUserProfile(id);

    if (isLoading) {
        return <Spinner fullScreen label="Loading profile..." />;
    }

    if (isError || !data?.user) {
        return (
            <div className="mx-auto w-full max-w-5xl px-6 py-10 space-y-4">
                <ErrorMessage
                    message={error?.message || "Could not load user profile."}
                />
                <Link
                    to={ROUTES.HOME}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-indigo-600 hover:text-indigo-500"
                >
                    <ArrowLeft className="h-4 w-4" />
                    <span>Back to Home</span>
                </Link>
            </div>
        );
    }

    return (
        <div className="mx-auto w-full max-w-5xl px-6 lg:px-8 py-8 space-y-6">
            <ProfileHeader profileUser={data.user} />
            <ProfileStats userId={data.user._id} stats={data.stats} />
            <ActivityTabs userId={data.user._id} stats={data.stats} />
        </div>
    );
}

export default ProfilePage;
