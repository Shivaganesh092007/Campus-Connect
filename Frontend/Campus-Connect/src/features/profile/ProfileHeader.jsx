import { Link } from "react-router-dom";
import { Calendar, Mail, Settings } from "lucide-react";
import { BRANCH_LABELS } from "../../constants/branches";
import { ROUTES } from "../../constants/routes";
import useAuth from "../../hooks/useAuth";
import Avatar from "../../components/ui/Avatar";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import FollowButton from "./FollowButton";

function ProfileHeader({ profileUser }) {
    const { user: currentUser } = useAuth();
    const isOwnProfile = Boolean(
        currentUser?._id &&
            profileUser?._id &&
            String(currentUser._id) === String(profileUser._id)
    );

    const memberSince = profileUser?.createdAt
        ? new Date(profileUser.createdAt).toLocaleDateString("en-IN", {
              month: "short",
              year: "numeric",
          })
        : "";

    return (
        <section className="rounded-2xl border border-slate-200/80 bg-gradient-to-r from-indigo-50/70 via-white to-sky-50/50 p-7 shadow-xs">
            <div className="flex items-start justify-between gap-6">
                <div className="flex items-center gap-5">
                    <Avatar
                        src={profileUser?.avatarImage}
                        name={profileUser?.fullName}
                        size="lg"
                        className="h-24 w-24 rounded-2xl text-2xl"
                    />

                    <div className="space-y-1.5">
                        <div className="flex items-center gap-2.5">
                            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                                {profileUser?.fullName}
                            </h1>
                            {profileUser?.branch && <Badge>{profileUser.branch}</Badge>}
                        </div>

                        <p className="text-sm font-medium text-slate-500">
                            @{profileUser?.username}
                        </p>

                        {profileUser?.branch && BRANCH_LABELS[profileUser.branch] && (
                            <p className="text-xs text-slate-500">
                                {BRANCH_LABELS[profileUser.branch]}
                            </p>
                        )}

                        <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-slate-500">
                            {isOwnProfile && profileUser?.email && (
                                <span className="inline-flex items-center gap-1.5">
                                    <Mail className="h-3.5 w-3.5" />
                                    <span>{profileUser.email}</span>
                                </span>
                            )}
                            {memberSince && (
                                <span className="inline-flex items-center gap-1.5">
                                    <Calendar className="h-3.5 w-3.5" />
                                    <span>Joined {memberSince}</span>
                                </span>
                            )}
                        </div>
                    </div>
                </div>

                <div className="shrink-0">
                    {isOwnProfile ? (
                        <Link to={ROUTES.SETTINGS}>
                            <Button
                                bgColor="bg-slate-100 hover:bg-slate-200"
                                textColor="text-slate-700"
                                className="border border-slate-200"
                            >
                                <Settings className="h-4 w-4" />
                                <span>Edit Profile</span>
                            </Button>
                        </Link>
                    ) : (
                        <FollowButton targetUserId={profileUser?._id} />
                    )}
                </div>
            </div>
        </section>
    );
}

export default ProfileHeader;
