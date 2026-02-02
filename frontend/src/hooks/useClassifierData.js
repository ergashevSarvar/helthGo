import { useQuery } from '@tanstack/react-query';
import { 
    topCategoryAPI, 
    categoryAPI, 
    lowCategoryAPI, 
    specializationAPI, 
    roomAPI 
} from '../api/categories';

export const useTopCategories = () => {
    return useQuery({
        queryKey: ['topCategories'],
        queryFn: async () => {
            const response = await topCategoryAPI.getAll();
            if (response.data.resultCode !== 0) {
                throw new Error(response.data.resultNote || 'Error fetching top categories');
            }
            return response.data.data || [];
        },
        staleTime: 10 * 60 * 1000, // 10 minutes
    });
};

export const useCategories = () => {
    return useQuery({
        queryKey: ['categories'],
        queryFn: async () => {
            const response = await categoryAPI.getAll();
            if (response.data.resultCode !== 0) {
                throw new Error(response.data.resultNote || 'Error fetching categories');
            }
            return response.data.data || [];
        },
        staleTime: 10 * 60 * 1000,
    });
};

export const useLowCategories = () => {
    return useQuery({
        queryKey: ['lowCategories'],
        queryFn: async () => {
            const response = await lowCategoryAPI.getAll();
            if (response.data.resultCode !== 0) {
                throw new Error(response.data.resultNote || 'Error fetching low categories');
            }
            return response.data.data || [];
        },
        staleTime: 10 * 60 * 1000,
    });
};

export const useSpecializations = () => {
    return useQuery({
        queryKey: ['specializations'],
        queryFn: async () => {
            const response = await specializationAPI.getAll();
            if (response.data.resultCode !== 0) {
                throw new Error(response.data.resultNote || 'Error fetching specializations');
            }
            return response.data.data || [];
        },
        staleTime: 10 * 60 * 1000,
    });
};

export const useRooms = () => {
    return useQuery({
        queryKey: ['rooms'],
        queryFn: async () => {
            const response = await roomAPI.getAll();
            if (response.data.resultCode !== 0) {
                throw new Error(response.data.resultNote || 'Error fetching rooms');
            }
            return response.data.data || [];
        },
        staleTime: 10 * 60 * 1000,
    });
};
