import axios from "axios";

const rawApiUrl = String(import.meta.env.VITE_API_URL || "")
    .trim()
    .replace(/\/+$/, "");

const baseURL = rawApiUrl
    ? rawApiUrl.endsWith("/api")
        ? rawApiUrl
        : `${rawApiUrl}/api`
    : "/api";

const api = axios.create({
    baseURL,
    withCredentials: true,
});

const AUTH_SKIP_REFRESH_URLS = [
    "/v2/users/login",
    "/v2/users/register",
    "/v2/users/refresh-token",
];

let isRefreshing = false;
let failedQueue = [];

const processQueue = (error) => {
    failedQueue.forEach(({ resolve, reject }) => {
        if (error) {
            reject(error);
        } else {
            resolve();
        }
    });
    failedQueue = [];
};

const normalizeApiError = (error) => {
    const serverMessage = error?.response?.data?.message;
    if (serverMessage) {
        error.message = serverMessage;
    }
    return error;
};

// Unwraping backend ApiResponse ({ statusCode, data, message, success }) in one place
api.interceptors.response.use(
    (response) => {
        const payload = response.data;
        if (payload && typeof payload === "object" && "data" in payload) {
            return payload.data;
        }
        return payload;
    },
    async (error) => {
        const originalRequest = error.config;
        const status = error.response?.status;
        const requestUrl = originalRequest?.url || "";

        const shouldSkipRefresh = AUTH_SKIP_REFRESH_URLS.some((url) =>
            requestUrl.includes(url)
        );

        if (
            status === 401 &&
            originalRequest &&
            !originalRequest._retry &&
            !shouldSkipRefresh
        ) {
            if (isRefreshing) {
                return new Promise((resolve, reject) => {
                    failedQueue.push({ resolve, reject });
                })
                    .then(() => api(originalRequest))
                    .catch((queueError) => Promise.reject(normalizeApiError(queueError)));
            }

            originalRequest._retry = true;
            isRefreshing = true;

            try {
                await axios.post(
                    `${baseURL}/v2/users/refresh-token`,
                    {},
                    { withCredentials: true }
                );
                processQueue(null);
                return api(originalRequest);
            } catch (refreshError) {
                processQueue(refreshError);
                return Promise.reject(normalizeApiError(refreshError));
            } finally {
                isRefreshing = false;
            }
        }

        return Promise.reject(normalizeApiError(error));
    }
);

export default api;