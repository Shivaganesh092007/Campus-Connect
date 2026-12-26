import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Upload, X } from "lucide-react";
import useDebounce from "../hooks/useDebounce";
import Button from "../components/ui/Button";
import EmptyState from "../components/common/EmptyState";
import ErrorMessage from "../components/common/ErrorMessage";
import Pagination from "../components/common/Pagination";
import Spinner from "../components/common/Spinner";
import DocumentCard from "../features/documents/DocumentCard";
import DocumentFilters from "../features/documents/DocumentFilters";
import UploadForm from "../features/documents/UploadForm";
import {
    useDeleteDocument,
    useDocuments,
} from "../features/documents/useDocuments";

function DocumentsPage() {
    const [searchParams, setSearchParams] = useSearchParams();
    const [showUploadForm, setShowUploadForm] = useState(false);

    const filters = {
        search: searchParams.get("search") || "",
        branch: searchParams.get("branch") || "",
        courseCode: searchParams.get("courseCode") || "",
    };
    const page = Math.max(1, Number(searchParams.get("page")) || 1);

    const debouncedSearch = useDebounce(filters.search, 350);
    const debouncedCourseCode = useDebounce(filters.courseCode, 350);

    const queryFilters = {
        search: debouncedSearch.trim(),
        branch: filters.branch,
        courseCode: debouncedCourseCode.trim().toUpperCase(),
        page,
        limit: 10,
    };

    const { data, isLoading, isError, error } = useDocuments(queryFilters);
    const deleteMutation = useDeleteDocument();

    const documents = data?.data || [];
    const total = data?.total ?? 0;
    const currentPage = data?.currentPage || page;
    const totalPages = data?.totalPages || 1;

    const handleFilterChange = (field, value) => {
        const nextParams = new URLSearchParams(searchParams);
        if (value) {
            nextParams.set(field, value);
        } else {
            nextParams.delete(field);
        }
        nextParams.delete("page");
        setSearchParams(nextParams, { replace: true });
    };

    const handlePageChange = (nextPage) => {
        const nextParams = new URLSearchParams(searchParams);
        if (nextPage > 1) {
            nextParams.set("page", String(nextPage));
        } else {
            nextParams.delete("page");
        }
        setSearchParams(nextParams);
    };

    const handleResetFilters = () => {
        setSearchParams({}, { replace: true });
    };

    const handleDelete = async (id) => {
        await deleteMutation.mutateAsync(id);
    };

    return (
        <div className="mx-auto w-full max-w-7xl px-6 lg:px-8 py-8 space-y-6">
            <div className="flex items-center justify-between gap-4 border-b border-slate-200 pb-5">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                        {filters.branch ? `${filters.branch} Resources` : "Study Resources"}
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                        {total} {total === 1 ? "resource" : "resources"} shared across campus
                    </p>
                </div>

                <Button
                    onClick={() => setShowUploadForm((prev) => !prev)}
                    bgColor={
                        showUploadForm
                            ? "bg-slate-100 hover:bg-slate-200"
                            : "bg-indigo-600 hover:bg-indigo-700"
                    }
                    textColor={showUploadForm ? "text-slate-700" : "text-white"}
                >
                    {showUploadForm ? (
                        <>
                            <X className="h-4 w-4" />
                            <span>Close Upload</span>
                        </>
                    ) : (
                        <>
                            <Upload className="h-4 w-4" />
                            <span>Upload Resource</span>
                        </>
                    )}
                </Button>
            </div>

            {showUploadForm && (
                <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
                    <div>
                        <h2 className="text-base font-semibold text-slate-900">
                            Share a Study Resource
                        </h2>
                        <p className="text-xs text-slate-500 mt-0.5">
                            Upload notes, question papers, or slides (up to 10 MB).
                        </p>
                    </div>
                    <UploadForm
                        onSuccess={() => setShowUploadForm(false)}
                        onCancel={() => setShowUploadForm(false)}
                    />
                </section>
            )}

            <DocumentFilters
                filters={filters}
                onChange={handleFilterChange}
                onReset={handleResetFilters}
            />

            {deleteMutation.isError && (
                <ErrorMessage
                    message={
                        deleteMutation.error?.message || "Failed to delete resource."
                    }
                />
            )}

            {isLoading ? (
                <Spinner fullScreen label="Loading resources..." />
            ) : isError ? (
                <ErrorMessage
                    message={error?.message || "Could not load resources."}
                />
            ) : documents.length === 0 ? (
                <EmptyState
                    title="No resources found"
                    description="Try clearing your filters or upload the first study material for this course."
                    action={
                        !showUploadForm && (
                            <Button onClick={() => setShowUploadForm(true)}>
                                <Upload className="h-4 w-4" />
                                <span>Upload Resource</span>
                            </Button>
                        )
                    }
                />
            ) : (
                <div className="rounded-2xl border border-slate-200/80 bg-white shadow-xs overflow-hidden">
                    <div className="divide-y divide-slate-200">
                        {documents.map((doc) => (
                            <DocumentCard
                                key={doc._id}
                                document={doc}
                                onDelete={handleDelete}
                                isDeleting={
                                    deleteMutation.isPending &&
                                    deleteMutation.variables === doc._id
                                }
                            />
                        ))}
                    </div>

                    {totalPages > 1 && (
                        <div className="px-6 pb-5 bg-slate-50/50">
                            <Pagination
                                currentPage={currentPage}
                                totalPages={totalPages}
                                onPageChange={handlePageChange}
                            />
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

export default DocumentsPage;
