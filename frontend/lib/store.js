import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import axios from 'axios';
import toast from 'react-hot-toast';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

// Auth Store
export const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isLoading: false,

      setToken: (token) => {
        set({ token });
        axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      },

      login: async (email, password) => {
        set({ isLoading: true });
        try {
          const { data } = await axios.post(`${API}/auth/login`, { email, password });
          set({ user: data.user, token: data.token, isLoading: false });
          axios.defaults.headers.common['Authorization'] = `Bearer ${data.token}`;
          toast.success(`Welcome back, ${data.user.name}!`);
          return { success: true };
        } catch (err) {
          set({ isLoading: false });
          toast.error(err.response?.data?.message || 'Login failed');
          return { success: false };
        }
      },

      register: async (name, email, mobile, password) => {
        set({ isLoading: true });
        try {
          const { data } = await axios.post(`${API}/auth/register`, { name, email, mobile, password });
          set({ user: data.user, token: data.token, isLoading: false });
          axios.defaults.headers.common['Authorization'] = `Bearer ${data.token}`;
          toast.success('Account created! Please verify your email.');
          return { success: true };
        } catch (err) {
          set({ isLoading: false });
          toast.error(err.response?.data?.message || 'Registration failed');
          return { success: false };
        }
      },

      googleLogin: async (credential) => {
        set({ isLoading: true });
        try {
          const { data } = await axios.post(`${API}/auth/google`, { credential });
          set({ user: data.user, token: data.token, isLoading: false });
          axios.defaults.headers.common['Authorization'] = `Bearer ${data.token}`;
          toast.success(`Welcome, ${data.user.name}!`);
          return { success: true };
        } catch (err) {
          set({ isLoading: false });
          toast.error('Google login failed');
          return { success: false };
        }
      },

      logout: () => {
        set({ user: null, token: null });
        delete axios.defaults.headers.common['Authorization'];
        useCartStore.getState().clearCart();
        toast.success('Logged out successfully');
      },

      updateUser: (user) => set({ user }),

      initAuth: () => {
        const { token } = get();
        if (token) {
          axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        }
      }
    }),
    {
      name: 'svt-auth',
      partialize: (state) => ({ token: state.token, user: state.user })
    }
  )
);

// Cart Store
export const useCartStore = create(
  persist(
    (set, get) => ({
      items: [],
      isLoading: false,

      fetchCart: async () => {
        const { token } = useAuthStore.getState();
        if (!token) return;
        try {
          const { data } = await axios.get(`${API}/cart`);
          set({ items: data.cart?.items || [] });
        } catch (err) {
          console.error('Cart fetch error:', err);
        }
      },

      addToCart: async (productId, quantity = 1) => {
        const { token } = useAuthStore.getState();
        if (!token) {
          toast.error('Please login to add items to cart');
          return false;
        }
        try {
          const { data } = await axios.post(`${API}/cart/add`, { productId, quantity });
          set({ items: data.cart.items });
          toast.success('Added to cart!');
          return true;
        } catch (err) {
          toast.error(err.response?.data?.message || 'Failed to add to cart');
          return false;
        }
      },

      updateQuantity: async (productId, quantity) => {
        try {
          const { data } = await axios.put(`${API}/cart/item/${productId}`, { quantity });
          set({ items: data.cart.items });
        } catch (err) {
          toast.error('Failed to update quantity');
        }
      },

      removeItem: async (productId) => {
        try {
          await axios.delete(`${API}/cart/item/${productId}`);
          set(state => ({ items: state.items.filter(i => i.product._id !== productId) }));
          toast.success('Item removed');
        } catch (err) {
          toast.error('Failed to remove item');
        }
      },

      clearCart: () => set({ items: [] }),

      get cartCount() {
        return get().items.reduce((sum, item) => sum + item.quantity, 0);
      },

      get cartTotal() {
        return get().items.reduce((sum, item) => {
          const price = item.product?.price || item.price;
          return sum + price * item.quantity;
        }, 0);
      }
    }),
    {
      name: 'svt-cart',
      partialize: (state) => ({ items: state.items })
    }
  )
);

// Wishlist Store
export const useWishlistStore = create(
  persist(
    (set, get) => ({
      items: [],

      fetchWishlist: async () => {
        const { token } = useAuthStore.getState();
        if (!token) return;
        try {
          const { data } = await axios.get(`${API}/wishlist`);
          set({ items: data.wishlist || [] });
        } catch (err) {
          console.error('Wishlist fetch error:', err);
        }
      },

      toggleWishlist: async (productId) => {
        const { token } = useAuthStore.getState();
        if (!token) {
          toast.error('Please login to save to wishlist');
          return;
        }
        try {
          const { data } = await axios.post(`${API}/wishlist/toggle`, { productId });
          if (data.added) {
            toast.success('Added to wishlist ❤️');
          } else {
            toast.success('Removed from wishlist');
          }
          await get().fetchWishlist();
        } catch (err) {
          toast.error('Failed to update wishlist');
        }
      },

      isInWishlist: (productId) => {
        return get().items.some(item => {
          const id = item._id || item;
          return id?.toString() === productId?.toString();
        });
      }
    }),
    {
      name: 'svt-wishlist',
      partialize: (state) => ({ items: state.items })
    }
  )
);
