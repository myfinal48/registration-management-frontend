import axios, {
    type AxiosError,
    type AxiosInstance,
    type InternalAxiosRequestConfig,
} from "axios"
import { getSession } from "next-auth/react"
import {getEnv} from "@/lib/env";

export const apiClient: AxiosInstance = axios.create({
    baseURL: getEnv().apiUrl,
    headers: {
        Accept: "application/json",
    },
})

apiClient.interceptors.request.use(
    async (config: InternalAxiosRequestConfig) => {
        try {
            const session = await getSession();
            config.headers = config.headers ?? {};

            if (session?.accessToken) {
                config.headers.Authorization = `Bearer ${session.accessToken}`;
            }

            if (config.method && ['post', 'put', 'patch'].includes(config.method.toLowerCase())) {
                if (config.data && !config.headers['Content-Type']) {
                    config.headers['Content-Type'] = 'application/json';
                }
            }
            return config;
        } catch (error) {
            return Promise.reject(
                error instanceof Error ? error : new Error("Request interceptor error")
            );
        }
    },
    (error: AxiosError) => {
        return Promise.reject(
            error instanceof Error ? error : new Error("Request error")
        );
    }
);

apiClient.interceptors.response.use(
    response => response,
    (error: AxiosError) => {
        if (typeof window !== "undefined") {
            const status = error.response?.status;

            if (status === 401) {
                const err = new Error("Session expired");
                err.name = "SessionExpiredError";
                window.location.href = `/login?error=session_expired`;
                return Promise.reject(err);
            }
            else if (status === 403) {
                const err = new Error("Unauthorized access");
                err.name = "UnauthorizedError";
                window.location.href = `/unauthorized`;
                return Promise.reject(err);
            }
            else if (status === 500) {
                const err = new Error("Server error");
                err.name = "ServerError";
                console.error("Server Error:", error);
                return Promise.reject(err);
            }

            if (!error.response) {
                const err = new Error("Network error");
                err.name = "NetworkError";
                console.error("Network Error:", error.message);
                return Promise.reject(err);
            }
        }

        return Promise.reject(
            error instanceof Error ? error : new Error("Unknown error")
        );
    }
);