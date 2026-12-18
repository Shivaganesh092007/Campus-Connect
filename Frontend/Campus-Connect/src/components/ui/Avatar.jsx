import { cn, getInitials } from "../../lib/utils";

const sizeClasses = {
    sm: "h-8 w-8 text-xs",
    md: "h-9 w-9 text-xs",
    lg: "h-16 w-16 text-lg",
};

function Avatar({ src = "", name = "", size = "md", className = "" }) {
    const dimensionClass = sizeClasses[size] || sizeClasses.md;

    if (src) {
        return (
            <img
                src={src}
                alt={name || "User avatar"}
                className={cn(
                    "rounded-full object-cover border border-slate-200 shrink-0",
                    dimensionClass,
                    className
                )}
            />
        );
    }

    return (
        <div
            className={cn(
                "flex items-center justify-center rounded-full bg-indigo-100 font-semibold text-indigo-700 shrink-0",
                dimensionClass,
                className
            )}
            aria-label={name || "User avatar"}
        >
            {getInitials(name)}
        </div>
    );
}

export default Avatar;