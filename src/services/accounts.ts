import apiClient from './apiClient';

export interface AccountPayload {
    id?: string;
    name: string;
    type: string;
    balance: number;
}

export const AccountsService = {
    getAll: async (): Promise<any[]> => {
        return apiClient.get('/accounts');
    },
    create: async (payload: AccountPayload): Promise<any> => {
        return apiClient.post('/accounts', payload);
    },
    update: async (payload: AccountPayload): Promise<any> => {
        return apiClient.put('/accounts', payload);
    },
    delete: async (payload: { id: string }): Promise<any> => {
        return apiClient.delete(`/accounts?id=${payload.id}`);
    },
};
