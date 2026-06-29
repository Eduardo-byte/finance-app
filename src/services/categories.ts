import apiClient from './apiClient';

export interface CategoryPayload {
    id?: string;
    name: string;
    type: string;
    icon?: string;
}

export const CategoriesService = {
    getAll: async (): Promise<any[]> => {
        return apiClient.get('/categories');
    },
    create: async (payload: CategoryPayload): Promise<any> => {
        return apiClient.post('/categories', payload);
    },
    update: async (payload: CategoryPayload): Promise<any> => {
        return apiClient.put('/categories', payload);
    },
    delete: async (payload: { id: string }): Promise<any> => {
        return apiClient.delete(`/categories?id=${payload.id}`);
    },
};
