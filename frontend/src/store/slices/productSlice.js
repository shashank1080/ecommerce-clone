import { createSlice } from '@reduxjs/toolkit';

const productSlice = createSlice({
  name: 'product',
  initialState: {
    items: [],
    categories: ['All'],
    filters: { search: '', category: 'All', sort: 'default', page: 0, limit: 12 },
    loading: false,
    error: null,
  },
  reducers: {
    setProducts: (state, { payload }) => {
      state.items = Array.isArray(payload) ? payload : [];
      state.loading = false;
      state.error = null;
    },
    setCategories: (state, { payload }) => {
      state.categories = ['All', ...(Array.isArray(payload) ? payload : [])];
    },
    setFilters: (state, { payload }) => {
      state.filters = { ...state.filters, ...payload };
    },
    setLoading: (state, { payload }) => {
      state.loading = payload !== false;
    },
    setError: (state, { payload }) => {
      state.error = payload;
      state.loading = false;
    },
  },
});

export const { setProducts, setCategories, setFilters, setLoading, setError } = productSlice.actions;
export const selectProducts = (state) => state.product.items;
export const selectProductFilters = (state) => state.product.filters;
export const selectProductLoading = (state) => state.product.loading;
export const selectProductError = (state) => state.product.error;
export const selectCategories = (state) => state.product.categories;
export default productSlice.reducer;
