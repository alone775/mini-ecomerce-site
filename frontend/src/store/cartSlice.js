import { createSlice } from '@reduxjs/toolkit';

const CART_STORAGE_KEY = 'webengoel_cart_v1';

const loadCartFromStorage = () => {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item) =>
        item &&
        Number.isInteger(Number(item.id)) &&
        Number(item.quantity) > 0 &&
        Number(item.price) >= 0
    );
  } catch {
    return [];
  }
};

const saveCartToStorage = (items) => {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota or private mode errors
  }
};

const initialState = {
  items: loadCartFromStorage(),
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart: (state, action) => {
      const { product, quantity = 1 } = action.payload || {};
      if (!product || !Number.isInteger(Number(product.id))) return;

      const addQty = Math.max(1, Math.floor(Number(quantity) || 1));
      const maxStock = Number.isInteger(Number(product.stock))
        ? Math.max(0, Number(product.stock))
        : 999;

      if (maxStock <= 0) return;

      const existing = state.items.find((item) => item.id === product.id);
      if (existing) {
        existing.stock = maxStock;
        existing.price = Number(product.price);
        existing.quantity = Math.min(existing.quantity + addQty, maxStock);
      } else {
        state.items.push({
          id: product.id,
          name: product.name,
          price: Number(product.price),
          category: product.category,
          image_url: product.image_url,
          stock: maxStock,
          quantity: Math.min(addQty, maxStock),
        });
      }

      saveCartToStorage(state.items);
    },

    removeFromCart: (state, action) => {
      const productId = Number(action.payload);
      state.items = state.items.filter((item) => item.id !== productId);
      saveCartToStorage(state.items);
    },

    increaseQuantity: (state, action) => {
      const productId = Number(action.payload);
      const existing = state.items.find((item) => item.id === productId);
      if (!existing) return;

      const maxStock = Number.isInteger(Number(existing.stock))
        ? existing.stock
        : 999;
      if (existing.quantity < maxStock) {
        existing.quantity += 1;
        saveCartToStorage(state.items);
      }
    },

    decreaseQuantity: (state, action) => {
      const productId = Number(action.payload);
      const existing = state.items.find((item) => item.id === productId);
      if (!existing) return;

      if (existing.quantity > 1) {
        existing.quantity -= 1;
      } else {
        state.items = state.items.filter((item) => item.id !== productId);
      }
      saveCartToStorage(state.items);
    },

    clearCart: (state) => {
      state.items = [];
      saveCartToStorage(state.items);
    },
  },
});

export const {
  addToCart,
  removeFromCart,
  increaseQuantity,
  decreaseQuantity,
  clearCart,
} = cartSlice.actions;

// Selectors
export const selectCartItems = (state) => state.cart.items;

export const selectCartTotalItems = (state) =>
  state.cart.items.reduce((sum, item) => sum + item.quantity, 0);

export const selectCartSubtotal = (state) =>
  state.cart.items.reduce(
    (sum, item) => sum + Number(item.price) * item.quantity,
    0
  );

export const selectCartItemById = (id) => (state) =>
  state.cart.items.find((item) => item.id === Number(id));

export default cartSlice.reducer;
