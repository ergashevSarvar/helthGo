// API functions for Category management
import api from './axios';

// TopCategory API calls
export const topCategoryAPI = {
    getAll: () => api.post('/api/topcat/all'),
    create: (data) => api.post('/api/topcat/create', data),
    update: (data) => api.post('/api/topcat/update', data),
    delete: (id) => api.post('/api/topcat/delete', { id })
};

// Category API calls  
export const categoryAPI = {
    getAll: () => api.post('/api/cat/all'),
    create: (data) => api.post('/api/cat/create', data),
    update: (data) => api.post('/api/cat/update', data),
    delete: (id) => api.post('/api/cat/delete', { id })
};

// LowCategory API calls
export const lowCategoryAPI = {
    getAll: () => api.post('/api/lowcat/all'),
    getPage: (data) => api.post('/api/lowcat/page', data),
    create: (data) => api.post('/api/lowcat/create', data),
    update: (data) => api.post('/api/lowcat/update', data),
    delete: (id) => api.post('/api/lowcat/delete', { id }),
    getHierarchy: (rootLowCategoryId) => api.post('/api/lowcat/hierarchy/get', { rootLowCategoryId }),
    saveHierarchy: (data) => api.post('/api/lowcat/hierarchy/save', data)
};

// Holiday API calls
export const holidayAPI = {
    getAll: () => api.post('/api/holiday/all'),
    create: (data) => api.post('/api/holiday/create', data),
    update: (data) => api.post('/api/holiday/update', data),
    delete: (id) => api.post('/api/holiday/delete', { id }),
    getByUserId: (userId) => api.post('/api/holiday/byUserId', { userId })
};

// Specialization (DoctorType) API calls
export const specializationAPI = {
    getAll: () => api.post('/api/doctortype/all'),
    create: (data) => api.post('/api/doctortype/create', data),
    update: (data) => api.post('/api/doctortype/update', data),
    delete: (id) => api.post('/api/doctortype/delete', { id })
};

// DoctorServices API calls
export const doctorServicesAPI = {
    getByUserId: (userId) => api.post('/api/doctorservices/byUserId', { userId }),
    save: (data) => api.post('/api/doctorservices/save', data),
    delete: (userId) => api.post('/api/doctorservices/delete', { userId })
};

// Room API calls
export const roomAPI = {
    getAll: () => api.post('/api/room/all'),
    create: (data) => api.post('/api/room/create', data),
    update: (data) => api.post('/api/room/update', data),
    delete: (id) => api.post('/api/room/delete', { id })
};
