export const ROUTES = Object.freeze({
    HOME: "/",
    LOGIN: "/login",
    REGISTER: "/register",
    QUESTIONS: "/questions",
    ASK_QUESTION: "/questions/ask",
    QUESTION_DETAIL: "/questions/:id",
    EDIT_QUESTION: "/questions/:id/edit",
    DOCUMENTS: "/documents",
    CAMPUS_BUZZ: "/campusbuzz",
});

export function getQuestionDetailRoute(id) {
    return `/questions/${id}`;
}

export function getEditQuestionRoute(id) {
    return `/questions/${id}/edit`;
}