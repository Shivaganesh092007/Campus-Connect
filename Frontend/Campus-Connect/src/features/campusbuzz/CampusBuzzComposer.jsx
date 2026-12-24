import { useState } from "react";
import { Loader2, Send } from "lucide-react";
import { cn } from "../../lib/utils";
import Button from "../../components/ui/Button";
import ErrorMessage from "../../components/common/ErrorMessage";

const MAX_CHARS = 500;

function CampusBuzzComposer({
    initialValue = "",
    onSubmit,
    onCancel = null,
    isSubmitting = false,
    apiError = "",
    submitLabel = "Post Buzz",
    placeholder = "Share what's happening on campus...",
}) {
    const [text, setText] = useState(initialValue);
    const [validationError, setValidationError] = useState("");

    const trimmedLength = text.trim().length;
    const charCount = text.length;
    const isOverLimit = trimmedLength > MAX_CHARS || charCount > MAX_CHARS;
    const isNearLimit = charCount >= 420 && charCount <= MAX_CHARS;

    const errorMessage = validationError || apiError;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setValidationError("");

        if (!text.trim()) {
            setValidationError("Please write something before posting.");
            return;
        }

        if (text.trim().length > MAX_CHARS) {
            setValidationError(`Post cannot exceed ${MAX_CHARS} characters.`);
            return;
        }

        const result = await onSubmit({ text: text.trim() });
        if (result !== false && !onCancel) {
            setText("");
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-3">
            <ErrorMessage message={errorMessage} />

            <textarea
                rows={onCancel ? 3 : 4}
                placeholder={placeholder}
                value={text}
                onChange={(e) => {
                    setText(e.target.value);
                    if (validationError) setValidationError("");
                }}
                className={cn(
                    "w-full rounded-xl border bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition-colors duration-200",
                    isOverLimit
                        ? "border-red-400 focus:border-red-500 focus:ring-2 focus:ring-red-100"
                        : "border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                )}
            />

            <div className="flex items-center justify-between gap-3">
                <span
                    className={cn(
                        "text-xs font-medium",
                        isOverLimit
                            ? "text-red-600"
                            : isNearLimit
                              ? "text-amber-600"
                              : "text-slate-400"
                    )}
                >
                    {charCount} / {MAX_CHARS} characters
                </span>

                <div className="flex items-center gap-2.5">
                    {onCancel && (
                        <Button
                            onClick={onCancel}
                            disabled={isSubmitting}
                            bgColor="bg-slate-100 hover:bg-slate-200"
                            textColor="text-slate-700"
                        >
                            Cancel
                        </Button>
                    )}
                    <Button
                        type="submit"
                        disabled={isSubmitting || isOverLimit || !text.trim()}
                    >
                        {isSubmitting ? (
                            <>
                                <Loader2 className="h-4 w-4 animate-spin" />
                                <span>Saving...</span>
                            </>
                        ) : (
                            <>
                                <Send className="h-4 w-4" />
                                <span>{submitLabel}</span>
                            </>
                        )}
                    </Button>
                </div>
            </div>
        </form>
    );
}

export default CampusBuzzComposer;
