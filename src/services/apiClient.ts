import axios from 'axios';
import { useAuthStore } from '../store/useAuthStore';
import AppLogger from '../utils/logger';

const apiClient = axios.create({
    baseURL: process.env.EXPO_PUBLIC_BACKEND_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request Interceptor: Automatically inject the access token
apiClient.interceptors.request.use(
    async (config) => {
        const session = useAuthStore.getState().session;
        if (session?.access_token) {
            config.headers.Authorization = `Bearer ${session.access_token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response Interceptor: Silent Token Refresh on 401
let isRefreshing = false;
let failedQueue: any[] = [];

const processQueue = (error: any, token: string | null = null) => {
    failedQueue.forEach((prom) => {
        if (token) {
            prom.resolve(token);
        } else {
            prom.reject(error);
        }
    });
    failedQueue = [];
};

apiClient.interceptors.response.use(
    (response) => {
        return response.data; // Return the parsed response body directly
    },
    async (error) => {
        const originalRequest = error.config;

        if (error.response?.status === 401 && !originalRequest._retry) {
            if (isRefreshing) {
                return new Promise((resolve, reject) => {
                    failedQueue.push({ resolve, reject });
                })
                    .then((token) => {
                        originalRequest.headers.Authorization = `Bearer ${token}`;
                        return apiClient(originalRequest);
                    })
                    .catch((err) => {
                        return Promise.reject(err);
                    });
            }

            originalRequest._retry = true;
            isRefreshing = true;

            const session = useAuthStore.getState().session;
            const refreshToken = session?.refresh_token;

            if (refreshToken) {
                AppLogger.network('[API] 401 Unauthorized detected. Attempting silent session refresh...');
                try {
                    const response = await axios.post(`${process.env.EXPO_PUBLIC_BACKEND_URL}/auth/refresh`, {
                        refresh_token: refreshToken,
                    });

                    if (response.status === 200 || response.status === 201) {
                        const newSession = response.data;
                        if (newSession?.session) {
                            AppLogger.network('[API] Silent session refresh succeeded. Retrying request...');
                            await useAuthStore.getState().setSession(newSession.session);
                            
                            const token = newSession.session.access_token;
                            processQueue(null, token);
                            
                            originalRequest.headers.Authorization = `Bearer ${token}`;
                            return apiClient(originalRequest);
                        }
                    }
                } catch (refreshError) {
                    AppLogger.error('[API] Silent refresh exception:', refreshError);
                    processQueue(refreshError, null);
                    await useAuthStore.getState().signOut();
                    return Promise.reject(refreshError);
                } finally {
                    isRefreshing = false;
                }
            } else {
                AppLogger.warn('[API] No refresh token available. Logging user out.');
                await useAuthStore.getState().signOut();
            }
        }

        const errorMessage = error.response?.data?.error || error.response?.data?.message || error.message;
        return Promise.reject(new Error(errorMessage));
    }
);

export default apiClient;
