import { RotateCcw, Search } from "lucide-react";
import { BRANCHES } from "../../constants/branches";
import { cn } from "../../lib/utils";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import Select from "../../components/ui/Select";

const STATUS_OPTIONS = ["Unsolved", "Solved"];

function QuestionFilters({ filters, onChange, onReset }) {
    const hasActiveFilters = Boolean(
        filters.search || filters.branch || filters.topic || filters.status
    );

    return (
        <div className="space-y-4">
            {/* Branch Pill Bar (LeetCode / Stack Overflow tag strip style) */}
            <div className="flex flex-wrap items-center gap-2">
                <button
                    type="button"
                    onClick={() => onChange("branch", "")}
                    className={cn(
                        "rounded-full px-3.5 py-1.5 text-xs font-semibold border transition-colors cursor-pointer",
                        !filters.branch
                            ? "bg-slate-900 text-white border-slate-900"
                            : "bg-white text-slate-600 border-slate-200 hover:bg-slate-100 hover:text-slate-900"
                    )}
                >
                    All Branches
                </button>

                {BRANCHES.map((branch) => {
                    const active = filters.branch === branch;
                    return (
                        <button
                            key={branch}
                            type="button"
                            onClick={() => onChange("branch", active ? "" : branch)}
                            className={cn(
                                "rounded-full px-3.5 py-1.5 text-xs font-semibold border transition-colors cursor-pointer",
                                active
                                    ? "bg-indigo-600 text-white border-indigo-600"
                                    : "bg-white text-slate-600 border-slate-200 hover:bg-slate-100 hover:text-slate-900"
                            )}
                        >
                            {branch}
                        </button>
                    );
                })}
            </div>

            {/* Search, Topic & Status Bar */}
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="grid grid-cols-12 gap-3 items-end">
                    <div className="col-span-5 relative">
                        <Input
                            label="Search"
                            placeholder="Search by question title..."
                            value={filters.search}
                            onChange={(e) => onChange("search", e.target.value)}
                            className="pl-9"
                        />
                        <Search className="pointer-events-none absolute left-3 top-[38px] h-4 w-4 text-slate-400" />
                    </div>

                    <div className="col-span-3">
                        <Input
                            label="Topic"
                            placeholder="e.g. DSA, DBMS, React"
                            value={filters.topic}
                            onChange={(e) => onChange("topic", e.target.value)}
                        />
                    </div>

                    <div className="col-span-3">
                        <Select
                            label="Status"
                            placeholder="All statuses"
                            options={STATUS_OPTIONS}
                            value={filters.status}
                            onChange={(e) => onChange("status", e.target.value)}
                        />
                    </div>

                    <div className="col-span-1">
                        <Button
                            onClick={onReset}
                            disabled={!hasActiveFilters}
                            bgColor="bg-slate-100 hover:bg-slate-200"
                            textColor="text-slate-700"
                            className="w-full px-3 py-2.5"
                            title="Reset filters"
                        >
                            <RotateCcw className="h-4 w-4" />
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default QuestionFilters;