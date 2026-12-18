/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
    getCurrentUser,
    loginUser,
    logoutUser,
    registerUser,
} from "../api/auth.api";
import { queryKeys } from "../constants/queryKeys";

export const AuthContext = createContext({
    user: null,
    isAuthenticated: false,
    isLoading: true,
    login: async () => {},
    register: async () => {},
    logout: async () => {},
    setUser: () => {},
});

export function AuthProvider({ children }) {
    const queryClient = useQueryClient();

    const { data: user = null, isLoading } = useQuery({
        queryKey: queryKeys.auth.me,
        queryFn: async () => {
            try {
                return await getCurrentUser();
            } catch (error) {
                if (error?.response?.status === 401) {
                    return null;
                }
                throw error;
            }
        },
        retry: false,
        staleTime: 5 * 60 * 1000,
    });

    const setUser = useCallback(
        (userData) => {
            queryClient.setQueryData(queryKeys.auth.me, userData);
        },
        [queryClient]
    );

    const login = useCallback(
        async (credentials) => {
            const data = await loginUser(credentials);
            const loggedInUser = data?.user || null;
            queryClient.setQueryData(queryKeys.auth.me, loggedInUser);
            return loggedInUser;
        },
        [queryClient]
    );

    const register = useCallback(async (formData) => {
        return await registerUser(formData);
    }, []);

    const logout = useCallback(async () => {
        try {
            await logoutUser();
        } finally {
            queryClient.setQueryData(queryKeys.auth.me, null);
            queryClient.removeQueries({
                predicate: (query) => query.queryKey[0] !== "auth",
            });
        }
    }, [queryClient]);

    const value = {
        user,
        isAuthenticated: Boolean(user),
        isLoading,
        login,
        register,
        logout,
        setUser,
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}