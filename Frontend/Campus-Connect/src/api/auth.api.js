import api from "./axios";

export const registerUser = async (formData) => {
    return await api.post("/v2/users/register", formData);
};

export const loginUser = async ({ identifier, password }) => {
    const trimmed = identifier.trim();
    const payload = trimmed.includes("@")
        ? { email: trimmed, password }
        : { username: trimmed, password };

    return await api.post("/v2/users/login", payload);
};

export const logoutUser = async () => {
    return await api.post("/v2/users/logout");
};

export const refreshAccessToken = async () => {
    return await api.post("/v2/users/refresh-token");
};

export const getCurrentUser = async () => {
    return await api.get("/v2/users/me");
};