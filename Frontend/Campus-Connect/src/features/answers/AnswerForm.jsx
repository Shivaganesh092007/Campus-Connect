import { useState } from "react";
import { Loader2, Send } from "lucide-react";
import Button from "../../components/ui/Button";
import ErrorMessage from "../../components/common/ErrorMessage";

function AnswerForm({
    initialValue = "",
    onSubmit,
    onCancel = null,
    isSubmitting = false,
    apiError = "",
    submitLabel = "Post Answer",
    placeholder = "Write a clear, helpful answer...",
}) {
    const [text, setText] = useState(initialValue);
    const [validationError, setValidationError] = useState("");

    const errorMessage = validationError || apiError;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setValidationError("");

        if (!text.trim()) {
            setValidationError("Please write an answer before submitting.");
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
                rows={4}
                placeholder={placeholder}
                value={text}
                onChange={(e) => {
                    setText(e.target.value);
                    if (validationError) setValidationError("");
                }}
                className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition-colors duration-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                required
            />

            <div className="flex items-center justify-end gap-2.5">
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
                <Button type="submit" disabled={isSubmitting}>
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
        </form>
    );
}

export default AnswerForm;