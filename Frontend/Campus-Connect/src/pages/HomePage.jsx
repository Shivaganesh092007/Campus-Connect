import { Link } from "react-router-dom";
import { Activity, ArrowRight } from "lucide-react";
import { BRANCH_LABELS } from "../constants/branches";
import { getProfileRoute } from "../constants/routes";
import useAuth from "../hooks/useAuth";
import Avatar from "../components/ui/Avatar";
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";

function HomePage() {
    const { user } = useAuth();

    return (
        <div className="mx-auto w-full max-w-7xl px-6 lg:px-8 py-10">
            <section className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
                <div className="flex items-center justify-between gap-6">
                    <div className="flex items-center gap-4">
                        <Avatar
                            src={user?.avatarImage}
                            name={user?.fullName}
                            size="lg"
                            className="rounded-2xl"
                        />
                        <div>
                            <div className="flex items-center gap-2">
                                <h1 className="text-2xl font-bold text-slate-900">
                                    Welcome, {user?.fullName}
                                </h1>
                                {user?.branch && <Badge>{user.branch}</Badge>}
                            </div>
                            <p className="mt-1 text-sm text-slate-500">
                                @{user?.username} · {user?.email}
                            </p>
                            {user?.branch && BRANCH_LABELS[user.branch] && (
                                <p className="mt-0.5 text-xs text-slate-400">
                                    {BRANCH_LABELS[user.branch]}
                                </p>
                            )}
                        </div>
                    </div>

                    {user?._id && (
                        <Link to={getProfileRoute(user._id)}>
                            <Button>
                                <Activity className="h-4 w-4" />
                                <span>User Activity</span>
                                <ArrowRight className="h-4 w-4" />
                            </Button>
                        </Link>
                    )}
                </div>
            </section>
        </div>
    );
}

export default HomePage;
