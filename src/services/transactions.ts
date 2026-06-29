import apiClient from './apiClient';

export interface TransactionPayload {
    id?: string;
    account_id: string;
    category_id: string;
    amount: number;
    type: string;
    date: string;
    note?: string;
    expense_nature?: string;
}

export const TransactionsService = {
    getAll: async (payload: { month: string; year: string }): Promise<any[]> => {
        return apiClient.get(`/transactions?month=${payload.month}&year=${payload.year}`);
    },
    create: async (payload: TransactionPayload): Promise<any> => {
        return apiClient.post('/transactions', payload);
    },
    update: async (payload: TransactionPayload): Promise<any> => {
        return apiClient.put('/transactions', payload);
    },
    delete: async (payload: { id: string }): Promise<any> => {
        return apiClient.delete(`/transactions?id=${payload.id}`);
    },
};
