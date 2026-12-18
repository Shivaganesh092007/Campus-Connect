import React, { useId } from "react";
import { cn } from "../../lib/utils";

const Input = React.forwardRef(function Input(
    { label, type = "text", error = "", className = "", ...props },
    ref
) {
    const id = useId();

    return (
        <div className="w-full">
            {label && (
                <label
                    className="inline-block mb-1.5 pl-0.5 text-sm font-medium text-slate-700"
                    htmlFor={id}
                >
                    {label}
                </label>
            )}
            <input
                type={type}
                id={id}
                ref={ref}
                className={cn(
                    "px-3.5 py-2.5 rounded-lg bg-white text-slate-900 placeholder:text-slate-400 outline-none border transition-colors duration-200 w-full text-sm",
                    error
                        ? "border-red-400 focus:border-red-500 focus:ring-2 focus:ring-red-100"
                        : "border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100",
                    className
                )}
                {...props}
            />
            {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
        </div>
    );
});

export default Input;
