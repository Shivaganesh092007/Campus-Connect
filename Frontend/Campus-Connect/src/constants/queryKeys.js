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
};