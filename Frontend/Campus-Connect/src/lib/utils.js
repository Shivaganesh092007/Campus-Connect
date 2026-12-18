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