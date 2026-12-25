export const queryKeys = {
    auth: {
        me: ["auth", "me"],
    },
    questions: {
        all: ["questions"],
        list: (filters) => ["questions", "list", filters],
        detail: (id) => ["questions", "detail", id],
    },
    answers: {
        all: (questionId) => ["answers", questionId],
        list: (questionId, page) => ["answers", questionId, page],
    },
    documents: {
        all: ["documents"],
        list: (filters) => ["documents", "list", filters],
    },
    campusBuzz: {
        all: ["campusbuzz"],
        feed: ["campusbuzz", "feed"],
    },
    users: {
        all: ["users"],
        profile: (id) => ["users", id, "profile"],
        activity: (id, tab, page) => ["users", id, "activity", tab, page],
        followers: (id, page, limit) => ["users", id, "followers", page, limit],
        following: (id, page, limit) => ["users", id, "following", page, limit],
        isFollowing: (currentUserId, targetUserId) => [
            "users",
            "isFollowing",
            currentUserId,
            targetUserId,
        ],
    },
};
