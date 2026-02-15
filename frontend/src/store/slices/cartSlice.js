import { createSlice } from '@reduxjs/toolkit';

const loadCart = () => {
  try {
    const cart = localStorage.getItem('cart');
    if (cart) return JSON.parse(cart);
  } catch (e) {}
  return [];
};

const saveCart = (items) => {
  localStorage.setItem('cart', JSON.stringify(items));
};

const cartSlice = createSlice({
  name: 'cart',
  initialState: { items: loadCart() },
  reducers: {
    addToCart: (state, { payload }) => {
      const existing = state.items.find(
        (i) => i.productId === payload.productId && (i.size ?? null) === (payload.size ?? null)
      );
      if (existing) {
        existing.quantity = Math.min(existing.quantity + (payload.quantity ?? 1), existing.maxStock ?? 999);
      } else {
        state.items.push({
          productId: payload.productId,
          name: payload.name,
          price: payload.price,
          image: payload.image,
          quantity: payload.quantity ?? 1,
          size: payload.size ?? null,
          maxStock: payload.maxStock ?? 999,
        });
      }
      saveCart(state.items);
    },
    updateQuantity: (state, { payload: { productId, size, quantity } }) => {
      const item = state.items.find(
        (i) => i.productId === productId && (i.size ?? null) === (size ?? null)
      );
      if (item) {
        item.quantity = Math.min(Math.max(0, quantity), item.maxStock ?? 999);
        if (item.quantity === 0) {
          state.items = state.items.filter(
            (i) => !(i.productId === productId && (i.size ?? null) === (size ?? null))
          );
        }
        saveCart(state.items);
      }
    },
    removeFromCart: (state, { payload: { productId, size } }) => {
      state.items = state.items.filter(
        (i) => !(i.productId === productId && (i.size ?? null) === (size ?? null))
      );
      saveCart(state.items);
    },
    clearCart: (state) => {
      state.items = [];
      saveCart([]);
    },
    setCartFromServer: (state, { payload }) => {
      state.items = Array.isArray(payload) ? payload : [];
    },
  },
});

export const { addToCart, updateQuantity, removeFromCart, clearCart, setCartFromServer } = cartSlice.actions;
export const selectCartItems = (state) => state.cart.items;
export const selectCartTotal = (state) =>
  state.cart.items.reduce((sum, i) => sum + Number(i.price) * i.quantity, 0);
export const selectCartCount = (state) =>
  state.cart.items.reduce((sum, i) => sum + i.quantity, 0);
export default cartSlice.reducer;
