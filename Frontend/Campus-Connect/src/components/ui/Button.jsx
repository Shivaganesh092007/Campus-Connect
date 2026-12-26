import { cn } from "../../lib/utils";

function Button({
    children,
    type = "button",
    bgColor = "bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 shadow-xs",
    textColor = "text-white",
    className = "",
    disabled = false,
    ...props
}) {
    return (
        <button
            type={type}
            disabled={disabled}
            className={cn(
                "inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-medium text-sm transition-all duration-150 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-indigo-500/30",
                bgColor,
                textColor,
                className
            )}
            {...props}
        >
            {children}
        </button>
    );
}

export default Button;
