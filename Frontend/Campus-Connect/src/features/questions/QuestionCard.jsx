import { Link } from "react-router-dom";
import { ROUTES, getProfileRoute, getQuestionDetailRoute } from "../../constants/routes";
import { formatRelativeTime } from "../../lib/utils";
import Avatar from "../../components/ui/Avatar";
import Badge from "../../components/ui/Badge";
import SolvedBadge from "./SolvedBadge";
import UpvoteButton from "./UpvoteButton";

function QuestionCard({ question, onToggleUpvote }) {
    const author = question.askedBy;

    return (
        <article className="p-5 hover:bg-slate-50/70 transition-colors duration-150">
            <div className="flex items-start gap-5">
                {/* Left Stats Rail (Stack Overflow style) */}
                <div className="w-28 shrink-0 flex flex-col items-end gap-2 pt-0.5">
                    <UpvoteButton
                        upvotes={question.upvotes}
                        onToggle={() => onToggleUpvote(question._id)}
                    />
                    <SolvedBadge status={question.status} />
                </div>

                {/* Main Content Column */}
                <div className="flex-1 min-w-0">
                    <Link
                        to={getQuestionDetailRoute(question._id)}
                        className="block group"
                    >
                        <h2 className="text-[17px] font-semibold text-indigo-700 group-hover:text-indigo-500 transition-colors">
                            {question.title}
                        </h2>
                        <p className="mt-1 text-sm text-slate-600 line-clamp-2">
                            {question.description}
                        </p>
                    </Link>

                    <div className="mt-3.5 flex items-center justify-between gap-4">
                        <div className="flex flex-wrap items-center gap-2">
                            <Link to={`${ROUTES.QUESTIONS}?branch=${question.branch}`}>
                                <Badge className="hover:bg-indigo-100 transition-colors">
                                    {question.branch}
                                </Badge>
                            </Link>
                            <Link
                                to={`${ROUTES.QUESTIONS}?topic=${encodeURIComponent(
                                    question.topic
                                )}`}
                            >
                                <Badge
                                    variant="slate"
                                    className="hover:bg-slate-200 transition-colors"
                                >
                                    {question.topic}
                                </Badge>
                            </Link>
                        </div>

                        <div className="flex items-center gap-2 text-xs text-slate-500 shrink-0">
                            {author?._id ? (
                                <Link
                                    to={getProfileRoute(author._id)}
                                    className="inline-flex items-center gap-2 hover:underline"
                                >
                                    <Avatar
                                        src={author?.avatarImage}
                                        name={author?.fullName}
                                        size="sm"
                                        className="h-5 w-5 text-[10px]"
                                    />
                                    <span className="font-medium text-indigo-700">
                                        {author?.fullName || "Student"}
                                    </span>
                                </Link>
                            ) : (
                                <>
                                    <Avatar
                                        src={author?.avatarImage}
                                        name={author?.fullName}
                                        size="sm"
                                        className="h-5 w-5 text-[10px]"
                                    />
                                    <span className="font-medium text-indigo-700">
                                        {author?.fullName || "Student"}
                                    </span>
                                </>
                            )}
                            <span>asked {formatRelativeTime(question.createdAt)}</span>
                        </div>
                    </div>
                </div>
            </div>
        </article>
    );
}

export default QuestionCard;