import api from "./axios";

export const getAllPosts = async (params = {}) => {
    return await api.get("/campusbuzz", { params });
};

export const createPost = async ({ text }) => {
    return await api.post("/campusbuzz", { text });
};

export const updatePost = async (id, { text }) => {
    return await api.patch(`/campusbuzz/${id}`, { text });
};

export const deletePost = async (id) => {
    return await api.delete(`/campusbuzz/${id}`);
};

export const toggleLike = async (id) => {
    return await api.post(`/campusbuzz/${id}/like`);
};
