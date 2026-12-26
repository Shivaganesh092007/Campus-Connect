import { BookOpen, Flame, MessageSquare } from "lucide-react";
import LoginForm from "../features/auth/LoginForm";

const highlights = [
    {
        title: "Branch-wise Q&A Forums",
        description: "Ask doubts, upvote solutions, and mark answers solved.",
        icon: MessageSquare,
        tone: "bg-indigo-100 text-indigo-700",
    },
    {
        title: "Shared Study Resources",
        description: "Find and share notes, PYQs, and slides by course code.",
        icon: BookOpen,
        tone: "bg-amber-100 text-amber-700",
    },
    {
        title: "Campus Buzz Feed",
        description: "Quick updates, announcements, and campus conversations.",
        icon: Flame,
        tone: "bg-rose-100 text-rose-700",
    },
];

function LoginPage() {
    return (
        <div className="mx-auto w-full max-w-6xl px-6 lg:px-8 py-12">
            <div className="grid grid-cols-12 gap-10 items-center">
                <div className="col-span-6 space-y-7">
                    <div className="space-y-3">
                        <span className="inline-flex items-center rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                            Built for your campus
                        </span>
                        <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 leading-tight">
                            One place to learn, ask, and share on campus.
                        </h1>
                        <p className="text-base text-slate-600 leading-relaxed max-w-lg">
                            Connect with students across branches to solve academic doubts,
                            swap study notes, and keep up with what&apos;s happening.
                        </p>
                    </div>

                    <div className="space-y-3.5 max-w-md">
                        {highlights.map((item) => {
                            const Icon = item.icon;
                            return (
                                <div
                                    key={item.title}
                                    className="flex items-start gap-3.5 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs"
                                >
                                    <span
                                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${item.tone}`}
                                    >
                                        <Icon className="h-4 w-4" />
                                    </span>
                                    <div>
                                        <p className="text-sm font-semibold text-slate-900">
                                            {item.title}
                                        </p>
                                        <p className="text-xs text-slate-500 mt-0.5">
                                            {item.description}
                                        </p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                <div className="col-span-6">
                    <LoginForm />
                </div>
            </div>
        </div>
    );
}

export default LoginPage;
