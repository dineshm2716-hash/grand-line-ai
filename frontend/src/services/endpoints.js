import api from './api';

const data = (p) => p.then((r) => r.data);

export const authApi = {
  register: (body) => data(api.post('/auth/register', body)),
  login: (body) => data(api.post('/auth/login', body)),
  forgot: (email) => data(api.post('/auth/forgot-password', { email })),
  reset: (token, password) => data(api.post('/auth/reset-password', { token, password })),
};

export const userApi = {
  me: () => data(api.get('/users/me')),
  update: (body) => data(api.put('/users/me', body)),
  changePassword: (body) => data(api.put('/users/me/password', body)),
};

export const dashboardApi = {
  get: () => data(api.get('/dashboard')),
};

export const conversationApi = {
  list: (q) => data(api.get('/conversations', { params: q ? { q } : {} })),
  get: (id) => data(api.get(`/conversations/${id}`)),
  rename: (id, title) => data(api.put(`/conversations/${id}`, { title })),
  remove: (id) => api.delete(`/conversations/${id}`),
};

export const aiApi = {
  chat: (body) => data(api.post('/ai/chat', body)),
  email: (body) => data(api.post('/ai/email', body)),
  summarize: (body) => data(api.post('/ai/summarize', body)),
  code: (body) => data(api.post('/ai/code-helper', body)),
  studyPlan: (body) => data(api.post('/ai/study-plan', body)),
};

export const taskApi = {
  list: () => data(api.get('/tasks')),
  create: (body) => data(api.post('/tasks', body)),
  update: (id, body) => data(api.put(`/tasks/${id}`, body)),
  remove: (id) => api.delete(`/tasks/${id}`),
};

export const studyApi = {
  list: () => data(api.get('/study-plans')),
  create: (body) => data(api.post('/study-plans', body)),
  update: (id, body) => data(api.put(`/study-plans/${id}`, body)),
  remove: (id) => api.delete(`/study-plans/${id}`),
};
