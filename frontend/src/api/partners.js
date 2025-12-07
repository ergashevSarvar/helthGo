import api from './axios';

export const partnerAPI = {
    getAll: () => api.post('/api/partner/all'),
    create: (partner) => api.post('/api/partner/create', partner),
    update: (partner) => api.post('/api/partner/update', partner),
    delete: (partner) => api.post('/api/partner/delete', partner),
};
