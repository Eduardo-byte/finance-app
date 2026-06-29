import apiClient from './apiClient';

export interface BudgetPayload {
    id?: string;
    category_id: string;
    amount: number;
    month: number;
    year: number;
}

export const BudgetsService = {
    getAll: async (): Promise<any[]> => {
        return apiClient.get('/budgets');
    },
    create: async (payload: BudgetPayload): Promise<any> => {
        return apiClient.post('/budgets', payload);
    },
    update: async (payload: { id: string; amount: number }): Promise<any> => {
        return apiClient.put('/budgets', payload);
    },
    delete: async (payload: { id: string }): Promise<any> => {
        return apiClient.delete(`/budgets?id=${payload.id}`);
    },
};
