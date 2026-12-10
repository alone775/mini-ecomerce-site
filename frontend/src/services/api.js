import axios from 'axios';

const API_BASE_URL =
  import.meta.env.VITE_API_URL?.replace(/\/+$/, '') || '/api';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 12000,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Extracts a clean, user-friendly error message from Axios errors.
 */
export const getApiErrorMessage = (error, fallbackMessage = 'Request failed.') => {
  if (error?.response?.data?.error) {
    return error.response.data.error;
  }
  if (error?.code === 'ECONNABORTED') {
    return 'Request timed out. Please check your connection and try again.';
  }
  if (!error?.response) {
    return 'Unable to reach the server. Please verify the backend API is running.';
  }
  return error?.message || fallbackMessage;
};

export const productService = {
  async getProducts({ search = '', category = '', sort = 'newest' } = {}) {
    const params = {};
    if (search.trim()) params.search = search.trim();
    if (category && category !== 'All') params.category = category;
    if (sort) params.sort = sort;

    const { data } = await apiClient.get('/products', { params });
    return data;
  },

  async getCategories() {
    const { data } = await apiClient.get('/products/categories');
    return data;
  },

  async getProductById(id) {
    const { data } = await apiClient.get(`/products/${id}`);
    return data;
  },
};

export const orderService = {
  async createOrder(payload) {
    const { data } = await apiClient.post('/orders', payload);
    return data;
  },

  async getOrderById(id) {
    const { data } = await apiClient.get(`/orders/${id}`);
    return data;
  },
};
