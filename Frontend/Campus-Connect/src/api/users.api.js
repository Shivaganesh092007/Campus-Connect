import api from "./axios";

export const getUserProfile = async (id) => {
    return await api.get(`/v2/users/${id}/profile`);
};

export const getUserActivity = async (id, params = {}) => {
    return await api.get(`/v2/users/${id}/activity`, { params });
};

export const toggleFollow = async (id) => {
    return await api.post(`/v2/users/${id}/follow`);
};

export const getFollowers = async (id, { followsPage = 1, followsLimit = 10 } = {}) => {
    return await api.get(`/v2/users/${id}/followers`, {
        params: { followsPage, followsLimit },
    });
};

export const getFollowing = async (id, { followsPage = 1, followsLimit = 10 } = {}) => {
    return await api.get(`/v2/users/${id}/following`, {
        params: { followsPage, followsLimit },
    });
};

export const checkIsFollowing = async (currentUserId, targetUserId) => {
    if (!currentUserId || !targetUserId || currentUserId === targetUserId) {
        return false;
    }

    let page = 1;
    const limit = 50;

    while (true) {
        const res = await getFollowing(currentUserId, {
            followsPage: page,
            followsLimit: limit,
        });
        const items = res?.data || [];
        if (items.some((item) => item?.following?._id === targetUserId)) {
            return true;
        }
        if (!res?.totalPages || page >= res.totalPages) {
            return false;
        }
        page += 1;
    }
};

export const updateProfile = async (formData) => {
    return await api.patch("/v2/users/update-profile", formData);
};

export const changePassword = async ({ oldPassword, newPassword }) => {
    return await api.patch("/v2/users/change-password", {
        oldPassword,
        newPassword,
    });
};

export const deleteAccount = async (password) => {
    return await api.delete("/v2/users/delete-account", {
        data: { password },
    });
};
