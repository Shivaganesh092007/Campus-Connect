export function cn(...classes) {
    return classes.filter(Boolean).join(" ");
}

export function getInitials(name, fallback = "CC") {
    if (!name || typeof name !== "string") return fallback;

    const initials = name
        .trim()
        .split(/\s+/)
        .map((part) => part[0])
        .join("")
        .slice(0, 2)
        .toUpperCase();

    return initials || fallback;
}

export function formatRelativeTime(dateInput) {
    if (!dateInput) return "";

    const date = new Date(dateInput);
    const diffSeconds = Math.floor((Date.now() - date.getTime()) / 1000);

    if (Number.isNaN(diffSeconds) || diffSeconds < 0) return "just now";
    if (diffSeconds < 60) return "just now";

    const diffMinutes = Math.floor(diffSeconds / 60);
    if (diffMinutes < 60) return `${diffMinutes}m ago`;

    const diffHours = Math.floor(diffMinutes / 60);
    if (diffHours < 24) return `${diffHours}h ago`;

    const diffDays = Math.floor(diffHours / 24);
    if (diffDays < 7) return `${diffDays}d ago`;

    return date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
    });
}