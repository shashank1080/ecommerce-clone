import { api } from './client';

export const authApi = {
  login: (email, password) => api.post('/api/auth/login', { email, password }).then((r) => r.data),
  signup: (name, email, password) => api.post('/api/auth/signup', { name, email, password }).then((r) => r.data),
};

function normalizeProduct(p) {
  if (!p) return p;
  return { ...p, image: p.imageUrl ?? p.image };
}

export const productsApi = {
  list: (params = {}) =>
    api
      .get('/api/products', {
        params: {
          page: params.page ?? 0,
          size: params.size ?? 12,
          search: params.search || undefined,
          category: params.category && params.category !== 'All' ? params.category : undefined,
          sort: params.sort || undefined,
        },
      })
      .then((r) => ({
        ...r.data,
        content: (r.data.content || []).map(normalizeProduct),
      })),
  getById: (id) => api.get(`/api/products/${id}`).then((r) => normalizeProduct(r.data)),
  categories: () => api.get('/api/products/categories').then((r) => r.data),
};

function normalizeCartItem(i) {
  if (!i) return i;
  return { ...i, maxStock: i.maxStock ?? 999 };
}

export const cartApi = {
  get: () => api.get('/api/cart').then((r) => (r.data || []).map(normalizeCartItem)),
  add: (item) => api.post('/api/cart', item),
  update: (productId, size, quantity) => api.patch('/api/cart', { productId, size, quantity }),
  remove: (productId, size) => api.delete('/api/cart', { params: { productId, size } }),
  clear: () => api.delete('/api/cart/clear'),
};

export const ordersApi = {
  create: (body) => api.post('/api/orders/create', body).then((r) => r.data),
  myOrders: () => api.get('/api/orders').then((r) => r.data),
};

export const paymentsApi = {
  verify: (body) => api.post('/api/payments/verify', body).then((r) => r.data),
};

export const adminApi = {
  stats: (days = 7) => api.get('/api/admin/stats', { params: { days } }).then((r) => r.data),
  revenueDaily: (days = 7) => api.get('/api/admin/revenue-daily', { params: { days } }).then((r) => r.data),
  topProducts: (limit = 5) => api.get('/api/admin/top-products', { params: { limit } }).then((r) => r.data),
};
