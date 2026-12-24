import api from "./axios";

export const getAllQuestions = async (params = {}) => {
    const cleanParams = Object.fromEntries(
        Object.entries(params).filter(([, value]) => value !== "" && value !== undefined && value !== null)
    );
    return await api.get("/questions", { params: cleanParams });
};

export const getQuestionById = async (id) => {
    return await api.get(`/questions/${id}`);
};

export const createQuestion = async ({ title, description, branch, topic }) => {
    return await api.post("/questions", { title, description, branch, topic });
};

export const updateQuestion = async (id, { title, description, branch, topic }) => {
    return await api.patch(`/questions/${id}`, { title, description, branch, topic });
};

export const deleteQuestion = async (id) => {
    return await api.delete(`/questions/${id}`);
};

export const toggleQuestionUpvote = async (id) => {
    return await api.post(`/questions/${id}/upvote`);
};

export const markQuestionSolved = async (id) => {
    return await api.patch(`/questions/${id}/solve`);
};