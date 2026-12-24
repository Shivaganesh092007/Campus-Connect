import { Inbox } from "lucide-react";

function EmptyState({ title = "Nothing here yet", description = "", action = null }) {
    return (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-12 text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
                <Inbox className="h-6 w-6" />
            </div>
            <h3 className="text-base font-semibold text-slate-900">{title}</h3>
            {description && (
                <p className="mt-1 text-sm text-slate-500 max-w-md mx-auto">
                    {description}
                </p>
            )}
            {action && <div className="mt-5 flex justify-center">{action}</div>}
        </div>
    );
}

export default EmptyState;