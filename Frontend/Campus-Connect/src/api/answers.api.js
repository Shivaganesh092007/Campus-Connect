import api from "./axios";

export const getAnswersForQuestion = async (questionId, params = {}) => {
    return await api.get(`/questions/${questionId}/answers`, { params });
};

export const createAnswer = async (questionId, { text }) => {
    return await api.post(`/questions/${questionId}/answers`, { text });
};

export const updateAnswer = async (questionId, answerId, { text }) => {
    return await api.patch(`/questions/${questionId}/answers/${answerId}`, { text });
};

export const deleteAnswer = async (questionId, answerId) => {
    return await api.delete(`/questions/${questionId}/answers/${answerId}`);
};

export const toggleAnswerUpvote = async (questionId, answerId) => {
    return await api.post(`/questions/${questionId}/answers/${answerId}/upvote`);
};