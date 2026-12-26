import React, { useId } from "react";
import { cn } from "../../lib/utils";

const Select = React.forwardRef(function Select(
    {
        options = [],
        label,
        placeholder = "Select an option",
        error = "",
        className = "",
        ...props
    },
    ref
) {
    const id = useId();

    return (
        <div className="w-full">
            {label && (
                <label
                    htmlFor={id}
                    className="inline-block mb-1.5 pl-0.5 text-sm font-medium text-slate-700"
                >
                    {label}
                </label>
            )}
            <select
                id={id}
                ref={ref}
                className={cn(
                    "px-3.5 py-2.5 rounded-xl bg-white text-slate-900 outline-none border transition-all duration-150 w-full text-sm shadow-2xs",
                    error
                        ? "border-red-400 focus:border-red-500 focus:ring-3 focus:ring-red-100"
                        : "border-slate-200 hover:border-slate-300 focus:border-indigo-500 focus:ring-3 focus:ring-indigo-100",
                    className
                )}
                {...props}
            >
                {placeholder && <option value="">{placeholder}</option>}
                {options.map((option) => {
                    const value = typeof option === "string" ? option : option.value;
                    const optionLabel = typeof option === "string" ? option : option.label;
                    return (
                        <option key={value} value={value}>
                            {optionLabel}
                        </option>
                    );
                })}
            </select>
            {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
        </div>
    );
});

export default Select;
