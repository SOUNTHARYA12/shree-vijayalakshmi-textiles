'use client';
import { useEffect } from 'react';
import { useAuthStore, useCartStore, useWishlistStore } from '../../lib/store';

export default function AuthProvider({ children }) {
  const { initAuth, user } = useAuthStore();
  const { fetchCart } = useCartStore();
  const { fetchWishlist } = useWishlistStore();

  useEffect(() => {
    initAuth();
  }, []);

  useEffect(() => {
    if (user) {
      fetchCart();
      fetchWishlist();
    }
  }, [user]);

  return children;
}
