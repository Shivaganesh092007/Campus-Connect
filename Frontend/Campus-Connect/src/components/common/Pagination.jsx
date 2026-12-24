import { ChevronLeft, ChevronRight } from "lucide-react";
import Button from "../ui/Button";

function Pagination({ currentPage = 1, totalPages = 1, onPageChange }) {
    if (totalPages <= 1) return null;

    const pages = [];
    const startPage = Math.max(1, currentPage - 2);
    const endPage = Math.min(totalPages, currentPage + 2);

    for (let page = startPage; page <= endPage; page += 1) {
        pages.push(page);
    }

    return (
        <div className="flex items-center justify-between border-t border-slate-200 pt-5">
            <p className="text-sm text-slate-500">
                Page <span className="font-semibold text-slate-800">{currentPage}</span> of{" "}
                <span className="font-semibold text-slate-800">{totalPages}</span>
            </p>

            <div className="flex items-center gap-1.5">
                <Button
                    onClick={() => onPageChange(currentPage - 1)}
                    disabled={currentPage <= 1}
                    bgColor="bg-white hover:bg-slate-100"
                    textColor="text-slate-700"
                    className="px-3 py-1.5 border border-slate-200"
                >
                    <ChevronLeft className="h-4 w-4" />
                    <span>Prev</span>
                </Button>

                {pages.map((page) => (
                    <Button
                        key={page}
                        onClick={() => onPageChange(page)}
                        bgColor={
                            page === currentPage
                                ? "bg-indigo-600"
                                : "bg-white hover:bg-slate-100"
                        }
                        textColor={
                            page === currentPage ? "text-white" : "text-slate-700"
                        }
                        className={`px-3 py-1.5 border ${
                            page === currentPage
                                ? "border-indigo-600"
                                : "border-slate-200"
                        }`}
                    >
                        {page}
                    </Button>
                ))}

                <Button
                    onClick={() => onPageChange(currentPage + 1)}
                    disabled={currentPage >= totalPages}
                    bgColor="bg-white hover:bg-slate-100"
                    textColor="text-slate-700"
                    className="px-3 py-1.5 border border-slate-200"
                >
                    <span>Next</span>
                    <ChevronRight className="h-4 w-4" />
                </Button>
            </div>
        </div>
    );
}

export default Pagination;