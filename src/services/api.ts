import { supabase } from './supabase';
import AppLogger from '../utils/logger';

export const callEdgeFunction = async (functionName: string, method: string = 'POST', body?: any, queryParams?: Record<string, string>) => {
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
    }

    const baseUrl = process.env.EXPO_PUBLIC_BACKEND_URL || `${process.env.EXPO_PUBLIC_SUPABASE_URL}/functions/v1`;
    const url = `${baseUrl}/${apiPath}${queryString}`;

    AppLogger.network(`Calling Backend API: ${apiPath}`, { method, url, body, queryParams });

    try {
        const response = await fetch(url, {
            method,
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${session?.access_token}`,
                'apikey': process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || '',
            },
            body: method !== 'GET' ? JSON.stringify(body) : undefined,
        });

        const text = await response.text();
        let result;
        try {
            result = JSON.parse(text);
        } catch (e) {
            AppLogger.error(`Failed to parse JSON response from ${functionName}`, { text });
            throw new Error(`Invalid JSON response: ${text.substring(0, 100)}`);
        }

        if (!response.ok) {
            AppLogger.error(`Edge Function ${functionName} error:`, result);
            throw new Error(result.error || 'Failed to call edge function');
        }

        AppLogger.network(`Edge Function ${functionName} success`, result);
        return result;
    } catch (error) {
        AppLogger.error(`Edge Function ${functionName} exception:`, error);
        throw error;
    }
};
