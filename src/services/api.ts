import { supabase } from './supabase';
import { useAuthStore } from '../store/useAuthStore';
import AppLogger from '../utils/logger';

export const callEdgeFunction = async (
    functionName: string,
    method: string = 'POST',
    body?: any,
    queryParams?: Record<string, string>,
    isRetry: boolean = false
): Promise<any> => {
    const { data: { session } } = await supabase.auth.getSession();
    
    let queryString = '';
    if (queryParams) {
        queryString = '?' + new URLSearchParams(queryParams).toString();
    } else if (body?.id) {
        queryString = `?id=${body.id}`;
    }

    // Map legacy Supabase functionName to clean NestJS REST endpoints
    let apiPath = functionName;
    if (process.env.EXPO_PUBLIC_BACKEND_URL) {
        if (functionName === 'manage-accounts') apiPath = 'accounts';
        else if (functionName === 'manage-transactions') apiPath = 'transactions';
        else if (functionName === 'manage-categories') apiPath = 'categories';
        else if (functionName === 'manage-budgets') apiPath = 'budgets';
        else if (functionName === 'get-analytics') apiPath = 'analytics';
        else if (functionName === 'dashboard-stats') apiPath = 'dashboard/stats';
        else if (functionName === 'ai-chat') apiPath = 'ai/chat';
        else if (functionName === 'db-query') apiPath = 'db/query';
        else if (functionName === 'manage-expense-natures') apiPath = 'expense-natures';
        else if (functionName === 'manage-recurring') apiPath = 'transactions/recurring';
    }

    const baseUrl = process.env.EXPO_PUBLIC_BACKEND_URL;
    const url = `${baseUrl}/${apiPath}${queryString}`;

    AppLogger.network(`Calling Backend API: ${apiPath}`, { method, url, body, queryParams });

    try {
        const response = await fetch(url, {
            method,
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${session?.access_token}`,
            },
            body: method !== 'GET' ? JSON.stringify(body) : undefined,
        });

        const text = await response.text();
        let result;
        try {
            result = JSON.parse(text);
        } catch {
            AppLogger.error(`Failed to parse JSON response from ${functionName}`, { text });
            throw new Error(`Invalid JSON response: ${text.substring(0, 100)}`);
        }

        if (!response.ok) {
            AppLogger.error(`Edge Function ${functionName} error:`, result);

            // 🔄 SILENT AUTH REFRESH & RETRY ON 401 UNAUTHORIZED
            if ((response.status === 401 || result?.statusCode === 401) && !isRetry) {
                AppLogger.network(`[API] 401 Unauthorized detected for ${functionName}. Attempting silent session refresh...`);
                const refreshToken = session?.refresh_token;
                if (refreshToken) {
                    try {
                        const refreshResponse = await fetch(`${baseUrl}/auth/refresh`, {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ refresh_token: refreshToken })
                        });
                        
                        if (refreshResponse.ok) {
                            const newSession = await refreshResponse.json();
                            if (newSession && newSession.session) {
                                AppLogger.network(`[API] Silent session refresh succeeded. Retrying ${functionName} with new token...`);
                                // Update global store state (persists as well)
                                await useAuthStore.getState().setSession(newSession.session);
                                return callEdgeFunction(functionName, method, body, queryParams, true);
                            }
                        }
                    } catch (refreshErr) {
                        AppLogger.error(`[API] Silent refresh exception:`, refreshErr);
                    }
                }

                // If we get here, refresh failed, meaning credentials are truly stale or expired
                AppLogger.error(`[API] Authentication refresh failed. Logging user out to clear stale credentials.`);
                await useAuthStore.getState().signOut();
            }

            throw new Error(result.error || 'Failed to call edge function');
        }

        AppLogger.network(`Edge Function ${functionName} success`, result);
        return result;
    } catch (error) {
        AppLogger.error(`Edge Function ${functionName} exception:`, error);
        throw error;
    }
};
