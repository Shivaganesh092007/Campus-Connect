import { Link } from "react-router-dom";
import {
    BookOpen,
    Flame,
    HelpCircle,
    MessageSquare,
    UserCheck,
    Users,
} from "lucide-react";
import { getFollowersRoute, getFollowingRoute } from "../../constants/routes";

function ProfileStats({ userId, stats = {} }) {
    const items = [
        {
            label: "Questions",
            value: stats.totalQuestions ?? 0,
            icon: HelpCircle,
        },
        {
            label: "Answers",
            value: stats.totalAnswers ?? 0,
            icon: MessageSquare,
        },
        {
            label: "Documents",
            value: stats.totalDocuments ?? 0,
            icon: BookOpen,
        },
        {
            label: "Posts",
            value: stats.totalPosts ?? 0,
            icon: Flame,
        },
        {
            label: "Followers",
            value: stats.totalFollowers ?? 0,
            icon: Users,
            to: getFollowersRoute(userId),
        },
        {
            label: "Following",
            value: stats.totalFollowing ?? 0,
            icon: UserCheck,
            to: getFollowingRoute(userId),
        },
    ];

    return (
        <section className="grid grid-cols-6 gap-4">
            {items.map((item) => {
                const Icon = item.icon;
                const content = (
                    <div className="flex flex-col items-center justify-center gap-1.5 py-4 px-3">
                        <Icon className="h-4 w-4 text-indigo-600" />
                        <span className="text-xl font-bold text-slate-900">
                            {item.value}
                        </span>
                        <span className="text-xs font-medium text-slate-500">
                            {item.label}
                        </span>
                    </div>
                );

                if (item.to) {
                    return (
                        <Link
                            key={item.label}
                            to={item.to}
                            className="rounded-2xl border border-slate-200/80 bg-white shadow-2xs hover:border-indigo-300 hover:bg-indigo-50/40 hover:shadow-xs transition-all"
                        >
                            {content}
                        </Link>
                    );
                }

                return (
                    <div
                        key={item.label}
                        className="rounded-2xl border border-slate-200/80 bg-white shadow-2xs"
                    >
                        {content}
                    </div>
                );
            })}
        </section>
    );
}

export default ProfileStats;
