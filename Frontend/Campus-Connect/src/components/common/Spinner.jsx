import { Loader2 } from "lucide-react";
import { cn } from "../../lib/utils";

function Spinner({ label = "", fullScreen = false, className = "" }) {
    return (
        <div
            className={cn(
                "flex flex-col items-center justify-center gap-3 text-slate-500",
                fullScreen ? "min-h-[60vh]" : "py-4",
                className
            )}
        >
            <Loader2 className="h-7 w-7 animate-spin text-indigo-600" />
            {label && <p className="text-sm font-medium">{label}</p>}
        </div>
    );
}

export default Spinner;