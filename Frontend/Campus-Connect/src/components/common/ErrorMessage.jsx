import { AlertCircle } from "lucide-react";
import { cn } from "../../lib/utils";

function ErrorMessage({ message = "", className = "" }) {
    if (!message) return null;

    return (
        <div
            role="alert"
            className={cn(
                "flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700",
                className
            )}
        >
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{message}</span>
        </div>
    );
}

export default ErrorMessage;