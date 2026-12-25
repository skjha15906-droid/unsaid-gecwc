import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
  },
});

// Public Confession APIs
export const confessionService = {
  getCaptcha: () => api.get('/confessions/captcha').then((r) => r.data),
  getAll: (params) => api.get('/confessions', { params }).then((r) => r.data),
  getById: (id) => api.get(`/confessions/${id}`).then((r) => r.data),
  create: (payload) => api.post('/confessions', payload).then((r) => r.data),
  react: (id, type) => api.post(`/confessions/${id}/reactions`, { type }).then((r) => r.data),
  report: (id, payload) => api.post(`/confessions/${id}/report`, payload).then((r) => r.data),
  getComments: (id) => api.get(`/confessions/${id}/comments`).then((r) => r.data),
  addComment: (id, content) =>
    api.post(`/confessions/${id}/comments`, { content }).then((r) => r.data),
  reportComment: (confessionId, commentId, payload) =>
    api.post(`/confessions/${confessionId}/comments/${commentId}/report`, payload).then((r) => r.data),
};

// Admin APIs
export const adminService = {
  login: (payload) => api.post('/admin/login', payload).then((r) => r.data),
  logout: () => api.post('/admin/logout').then((r) => r.data),
  getMe: () => api.get('/admin/me').then((r) => r.data),
  getDashboard: () => api.get('/admin/dashboard').then((r) => r.data),
  getPending: () => api.get('/admin/pending').then((r) => r.data),
  getPublished: (search = '') =>
    api.get('/admin/published', { params: search ? { search } : {} }).then((r) => r.data),
  approveConfession: (id) => api.patch(`/admin/confessions/${id}/approve`).then((r) => r.data),
  rejectConfession: (id, reason = '') =>
    api.patch(`/admin/confessions/${id}/reject`, { reason }).then((r) => r.data),
  deleteConfession: (id) => api.delete(`/admin/confessions/${id}`).then((r) => r.data),
  getReports: (status = 'open') =>
    api.get('/admin/reports', { params: { status } }).then((r) => r.data),
  resolveReport: (id, action) =>
    api.patch(`/admin/reports/${id}/resolve`, { action }).then((r) => r.data),
  getComments: (status = 'pending') =>
    api.get('/admin/comments', { params: { status } }).then((r) => r.data),
  approveComment: (id) => api.patch(`/admin/comments/${id}/approve`).then((r) => r.data),
  rejectComment: (id) => api.patch(`/admin/comments/${id}/reject`).then((r) => r.data),
  deleteComment: (id) => api.delete(`/admin/comments/${id}`).then((r) => r.data),
};

export default api;
