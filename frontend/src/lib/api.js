import axios from 'axios';

const API_URL = `${process.env.REACT_APP_BACKEND_URL}/api`;

const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401 errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;

// API functions
export const authAPI = {
  login: (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
  me: () => api.get('/auth/me'),
  logout: () => api.post('/auth/logout'),
};

export const usersAPI = {
  getAll: () => api.get('/users'),
  getById: (id) => api.get(`/users/${id}`),
  update: (id, data) => api.put(`/users/${id}`, data),
  delete: (id) => api.delete(`/users/${id}`),
  resetPassword: (id) => api.post(`/users/${id}/reset-password`),
};

export const animalsAPI = {
  getAll: (params) => api.get('/animals', { params }),
  getById: (id) => api.get(`/animals/${id}`),
  getByBoucle: (boucleId) => api.get(`/animals/boucle/${boucleId}`),
  create: (data) => api.post('/animals', data),
  update: (id, data) => api.put(`/animals/${id}`, data),
  addHealthRecord: (id, data) => api.post(`/animals/${id}/health-record`, data),
};

export const bouclesAPI = {
  getAll: (params) => api.get('/boucles', { params }),
  createBatch: (data) => api.post('/boucles/batch', data),
  assign: (agentId, lotNumber, quantity) => 
    api.post(`/boucles/assign?agent_id=${agentId}&lot_number=${lotNumber}&quantity=${quantity}`),
  updateStatus: (id, status) => api.put(`/boucles/${id}/status?status=${status}`),
};

export const movementsAPI = {
  getAll: (params) => api.get('/movements', { params }),
  create: (data) => api.post('/movements', data),
  approve: (id) => api.put(`/movements/${id}/approve`),
};

export const declarationsAPI = {
  getAll: (params) => api.get('/declarations', { params }),
  create: (data) => api.post('/declarations', data),
};

export const slaughterAPI = {
  declare: (data) => api.post('/slaughter', data),
  getCertificates: () => api.get('/slaughter/certificates'),
  getCertificate: (id) => api.get(`/slaughter/certificates/${id}`),
};

export const verifyAPI = {
  verify: (boucleId) => api.get(`/verify/${boucleId}`),
};

export const statsAPI = {
  getDashboard: () => api.get('/stats/dashboard'),
  getAgent: (agentId) => api.get(`/stats/agent/${agentId}`),
};

export const auditAPI = {
  getLogs: (params) => api.get('/audit-logs', { params }),
};

export const seedAPI = {
  seedDemo: () => api.post('/seed-demo-data'),
};
