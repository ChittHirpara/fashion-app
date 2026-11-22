// Shoplon Expo - Bookmark & Wishlist Context
// Synchronizes bookmark toggles from Product Cards to the Bookmark Screen

import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Product, DEMO_POPULAR_PRODUCTS } from '../data/products';

interface BookmarkContextType {
  bookmarkedIds: string[];
  bookmarkedProducts: Product[];
  isBookmarked: (id: string) => boolean;
  toggleBookmark: (product: Product) => Promise<void>;
  clearBookmarks: () => Promise<void>;
}

const BookmarkContext = createContext<BookmarkContextType | null>(null);
const BOOKMARKS_STORAGE_KEY = '@shoplon_bookmarks_v1';

export const BookmarkProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [bookmarkedProducts, setBookmarkedProducts] = useState<Product[]>([]);

  useEffect(() => {
    loadBookmarks();
  }, []);

  const loadBookmarks = async () => {
    try {
      const stored = await AsyncStorage.getItem(BOOKMARKS_STORAGE_KEY);
      if (stored) {
        setBookmarkedProducts(JSON.parse(stored));
      } else {
        // Default to first 2 demo products for instant preview fidelity matching Flutter
        const initial = [DEMO_POPULAR_PRODUCTS[0], DEMO_POPULAR_PRODUCTS[2]];
        setBookmarkedProducts(initial);
        await AsyncStorage.setItem(BOOKMARKS_STORAGE_KEY, JSON.stringify(initial));
      }
    } catch (e) {
      console.warn('Failed to load bookmarks from storage:', e);
    }
  };

  const isBookmarked = (id: string): boolean => {
    return bookmarkedProducts.some((p) => p.id === id);
  };

  const toggleBookmark = async (product: Product) => {
    try {
      let updated: Product[];
      if (isBookmarked(product.id)) {
        updated = bookmarkedProducts.filter((p) => p.id !== product.id);
      } else {
        updated = [product, ...bookmarkedProducts];
      }
      setBookmarkedProducts(updated);
      await AsyncStorage.setItem(BOOKMARKS_STORAGE_KEY, JSON.stringify(updated));
    } catch (e) {
      console.warn('Failed to persist bookmark state:', e);
    }
  };

  const clearBookmarks = async () => {
    try {
      await AsyncStorage.removeItem(BOOKMARKS_STORAGE_KEY);
      setBookmarkedProducts([]);
    } catch (e) {
      console.warn('Failed to clear bookmarks:', e);
    }
  };

  const bookmarkedIds = bookmarkedProducts.map((p) => p.id);

  return (
    <BookmarkContext.Provider
      value={{
        bookmarkedIds,
        bookmarkedProducts,
        isBookmarked,
        toggleBookmark,
        clearBookmarks,
      }}
    >
      {children}
    </BookmarkContext.Provider>
  );
};

export const useBookmarks = (): BookmarkContextType => {
  const context = useContext(BookmarkContext);
  if (!context) {
    throw new Error('useBookmarks must be used within a BookmarkProvider');
  }
  return context;
};
