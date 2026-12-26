import { cn } from "../../lib/utils";

function Skeleton({ className = "" }) {
    return (
        <div
            aria-hidden="true"
            className={cn("animate-pulse rounded-lg bg-slate-200/70", className)}
        />
    );
}

export default Skeleton;
