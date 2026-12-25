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
    PROFILE: "/users/:id",
    FOLLOWERS: "/users/:id/followers",
    FOLLOWING: "/users/:id/following",
    SETTINGS: "/settings",
});

export function getQuestionDetailRoute(id) {
    return `/questions/${id}`;
}

export function getEditQuestionRoute(id) {
    return `/questions/${id}/edit`;
}

export function getProfileRoute(id) {
    return `/users/${id}`;
}

export function getFollowersRoute(id) {
    return `/users/${id}/followers`;
}

export function getFollowingRoute(id) {
    return `/users/${id}/following`;
}
