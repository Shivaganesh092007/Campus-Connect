import { CheckCircle2, Clock } from "lucide-react";
import Badge from "../../components/ui/Badge";

function SolvedBadge({ status = "Unsolved" }) {
    const isSolved = status === "Solved";

    return (
        <Badge variant={isSolved ? "emerald" : "amber"} className="gap-1">
            {isSolved ? (
                <CheckCircle2 className="h-3.5 w-3.5" />
            ) : (
                <Clock className="h-3.5 w-3.5" />
            )}
            <span>{status}</span>
        </Badge>
    );
}

export default SolvedBadge;