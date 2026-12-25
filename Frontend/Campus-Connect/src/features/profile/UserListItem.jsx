import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { getProfileRoute } from "../../constants/routes";
import Avatar from "../../components/ui/Avatar";

function UserListItem({ user }) {
    if (!user?._id) return null;

    return (
        <Link
            to={getProfileRoute(user._id)}
            className="flex items-center justify-between gap-4 p-4 hover:bg-slate-50 transition-colors"
        >
            <div className="flex items-center gap-3.5 min-w-0">
                <Avatar src={user.avatarImage} name={user.fullName} size="md" />
                <div className="min-w-0 leading-tight">
                    <p className="text-sm font-semibold text-slate-900 truncate">
                        {user.fullName}
                    </p>
                    <p className="text-xs text-slate-500 truncate">
                        @{user.username}
                    </p>
                </div>
            </div>

            <span className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 shrink-0">
                <span>View Profile</span>
                <ArrowRight className="h-3.5 w-3.5" />
            </span>
        </Link>
    );
}

export default UserListItem;
