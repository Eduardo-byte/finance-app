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

    const url = `${process.env.EXPO_PUBLIC_SUPABASE_URL}/functions/v1/${functionName}${queryString}`;

    AppLogger.network(`Calling Edge Function: ${functionName}`, { method, url, body, queryParams });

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
