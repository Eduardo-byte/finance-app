import apiClient from './apiClient';

export interface RecurringPayload {
    id?: string;
    amount: number;
    account_id: string;
    category_id: string;
    frequency: string;
    next_run_date: string;
    note?: string;
}

export const RecurringService = {
    getAll: async (): Promise<any[]> => {
        return apiClient.get('/transactions/recurring');
    },
    create: async (payload: RecurringPayload): Promise<any> => {
        return apiClient.post('/transactions/recurring', payload);
    },
    delete: async (id: string): Promise<any> => {
        return apiClient.delete(`/transactions/recurring?id=${id}`);
    },
};
