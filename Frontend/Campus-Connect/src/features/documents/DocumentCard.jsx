import { useState } from "react";
import { Link } from "react-router-dom";
import { ExternalLink, FileText, Trash2 } from "lucide-react";
import { getProfileRoute } from "../../constants/routes";
import { formatRelativeTime } from "../../lib/utils";
import useAuth from "../../hooks/useAuth";
import Avatar from "../../components/ui/Avatar";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import ConfirmDialog from "../../components/common/ConfirmDialog";

function DocumentCard({ document, onDelete, isDeleting = false }) {
    const { user } = useAuth();
    const [confirmOpen, setConfirmOpen] = useState(false);

    const uploader = document.uploadedBy;
    const isOwner = Boolean(
        user?._id &&
            uploader?._id &&
            String(uploader._id) === String(user._id)
    );

    const handleConfirmDelete = async () => {
        try {
            await onDelete(document._id);
            setConfirmOpen(false);
        } catch {
            // Keep dialog open if deletion fails
        }
    };

    return (
        <article className="p-5 hover:bg-slate-50/70 transition-colors duration-150">
            <div className="flex items-center justify-between gap-6">
                <div className="flex items-start gap-4 min-w-0 flex-1">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100">
                        <FileText className="h-5 w-5" />
                    </span>

                    <div className="min-w-0 space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                            <h2 className="text-base font-semibold text-slate-900 truncate">
                                {document.title}
                            </h2>
                            <Badge>{document.branch}</Badge>
                            <Badge variant="slate">{document.courseCode}</Badge>
                        </div>

                        <div className="flex items-center gap-2 text-xs text-slate-500">
                            {uploader?._id ? (
                                <Link
                                    to={getProfileRoute(uploader._id)}
                                    className="inline-flex items-center gap-2 hover:underline"
                                >
                                    <Avatar
                                        src={uploader?.avatarImage}
                                        name={uploader?.fullName}
                                        size="sm"
                                        className="h-5 w-5 text-[10px]"
                                    />
                                    <span className="font-medium text-slate-700">
                                        {uploader?.fullName || "Student"}
                                    </span>
                                </Link>
                            ) : (
                                <>
                                    <Avatar
                                        src={uploader?.avatarImage}
                                        name={uploader?.fullName}
                                        size="sm"
                                        className="h-5 w-5 text-[10px]"
                                    />
                                    <span className="font-medium text-slate-700">
                                        {uploader?.fullName || "Student"}
                                    </span>
                                </>
                            )}
                            {uploader?.username && <span>@{uploader.username}</span>}
                            <span>·</span>
                            <span>uploaded {formatRelativeTime(document.createdAt)}</span>
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                    <a
                        href={document.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        <Button
                            bgColor="bg-indigo-50 hover:bg-indigo-100"
                            textColor="text-indigo-700"
                            className="px-3.5 py-2 border border-indigo-200"
                        >
                            <ExternalLink className="h-4 w-4" />
                            <span>Open File</span>
                        </Button>
                    </a>

                    {isOwner && (
                        <Button
                            onClick={() => setConfirmOpen(true)}
                            bgColor="bg-red-50 hover:bg-red-100"
                            textColor="text-red-600"
                            className="px-3 py-2 border border-red-200"
                            title="Delete upload"
                        >
                            <Trash2 className="h-4 w-4" />
                            <span>Delete</span>
                        </Button>
                    )}
                </div>
            </div>

            <ConfirmDialog
                isOpen={confirmOpen}
                title="Delete resource?"
                message={`This will permanently remove "${document.title}" from Campus Connect.`}
                isLoading={isDeleting}
                onConfirm={handleConfirmDelete}
                onCancel={() => setConfirmOpen(false)}
            />
        </article>
    );
}

export default DocumentCard;
