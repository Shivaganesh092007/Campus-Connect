import { cn } from "../../lib/utils";

function Button({
    children,
    type = "button",
    bgColor = "bg-indigo-600 hover:bg-indigo-700",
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
                "inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg font-medium text-sm transition-colors duration-200 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed",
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

