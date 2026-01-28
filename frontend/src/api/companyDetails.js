import api from './axios';

export const companyDetailsAPI = {
    get: () => api.get('/api/company-details'),
    save: (data) => api.post('/api/company-details', data),
};
