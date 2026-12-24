import { cn } from "../../lib/utils";

const variantClasses = {
    indigo: "bg-indigo-50 text-indigo-700 border-indigo-100",
    emerald: "bg-emerald-50 text-emerald-700 border-emerald-200",
    amber: "bg-amber-50 text-amber-700 border-amber-200",
    slate: "bg-slate-100 text-slate-600 border-slate-200",
};

function Badge({ children, variant = "indigo", className = "" }) {
    return (
        <span
            className={cn(
                "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold",
                variantClasses[variant] || variantClasses.indigo,
                className
            )}
        >
            {children}
        </span>
    );
}

export default Badge;
