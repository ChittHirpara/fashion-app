import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Product, CartItem } from '../types/shop';

const STORAGE_KEYS = {
  WISHLIST: '@rewear_shop_wishlist_v1',
  CART: '@rewear_shop_cart_v1',
};

interface ShopContextType {
  wishlist: Product[];
  cart: CartItem[];
  isInWishlist: (productId: string) => boolean;
  toggleWishlist: (product: Product) => void;
  addToCart: (
    product: Product,
    size?: string,
    color?: string,
    quantity?: number
  ) => void;
  removeFromCart: (productId: string, size?: string) => void;
  updateCartQuantity: (productId: string, size: string, quantity: number) => void;
  clearCart: () => void;
  cartCount: number;
  cartSubtotal: number;
  isInitialized: boolean;
}

const ShopContext = createContext<ShopContextType | undefined>(undefined);

export const ShopProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [wishlist, setWishlist] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isInitialized, setIsInitialized] = useState(false);

  // Load wishlist & cart from AsyncStorage on app launch
  useEffect(() => {
    let isMounted = true;
    async function restoreShopState() {
      try {
        const [savedWishlist, savedCart] = await Promise.all([
          AsyncStorage.getItem(STORAGE_KEYS.WISHLIST),
          AsyncStorage.getItem(STORAGE_KEYS.CART),
        ]);

        if (isMounted) {
          if (savedWishlist) {
            try {
              setWishlist(JSON.parse(savedWishlist));
            } catch (e) {
              console.warn('[ShopContext] Error parsing wishlist:', e);
            }
          }
          if (savedCart) {
            try {
              setCart(JSON.parse(savedCart));
            } catch (e) {
              console.warn('[ShopContext] Error parsing cart:', e);
            }
          }
          setIsInitialized(true);
        }
      } catch (err) {
        console.warn('[ShopContext] Failed to load shopping state:', err);
        if (isMounted) setIsInitialized(true);
      }
    }

    restoreShopState();

    return () => {
      isMounted = false;
    };
  }, []);

  // Save wishlist changes
  const saveWishlist = async (items: Product[]) => {
    setWishlist(items);
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.WISHLIST, JSON.stringify(items));
    } catch (err) {
      console.warn('[ShopContext] Error persisting wishlist:', err);
    }
  };

  // Save cart changes
  const saveCart = async (items: CartItem[]) => {
    setCart(items);
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(items));
    } catch (err) {
      console.warn('[ShopContext] Error persisting cart:', err);
    }
  };

  const isInWishlist = (productId: string): boolean => {
    return wishlist.some((item) => item.id === productId);
  };

  const toggleWishlist = (product: Product) => {
    const exists = wishlist.some((item) => item.id === product.id);
    if (exists) {
      const next = wishlist.filter((item) => item.id !== product.id);
      saveWishlist(next);
    } else {
      const next = [product, ...wishlist];
      saveWishlist(next);
    }
  };

  const addToCart = (
    product: Product,
    size?: string,
    color?: string,
    quantity = 1
  ) => {
    const chosenSize = size || product.sizes[0] || 'Standard';
    const chosenColor = color || (product.colors[0]?.name ?? 'Standard');

    setCart((prevCart) => {
      const existingIndex = prevCart.findIndex(
        (item) =>
          item.product.id === product.id &&
          item.size === chosenSize &&
          item.color === chosenColor
      );

      let nextCart: CartItem[];
      if (existingIndex > -1) {
        nextCart = prevCart.map((item, idx) =>
          idx === existingIndex
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      } else {
        nextCart = [
          {
            product,
            size: chosenSize,
            color: chosenColor,
            quantity,
          },
          ...prevCart,
        ];
      }

      saveCart(nextCart);
      return nextCart;
    });
  };

  const removeFromCart = (productId: string, size?: string) => {
    setCart((prevCart) => {
      const nextCart = prevCart.filter(
        (item) => !(item.product.id === productId && (!size || item.size === size))
      );
      saveCart(nextCart);
      return nextCart;
    });
  };

  const updateCartQuantity = (
    productId: string,
    size: string,
    quantity: number
  ) => {
    if (quantity <= 0) {
      removeFromCart(productId, size);
      return;
    }

    setCart((prevCart) => {
      const nextCart = prevCart.map((item) =>
        item.product.id === productId && item.size === size
          ? { ...item, quantity }
          : item
      );
      saveCart(nextCart);
      return nextCart;
    });
  };

  const clearCart = () => {
    saveCart([]);
  };

  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);

  const cartSubtotal = cart.reduce(
    (total, item) => total + item.product.price * item.quantity,
    0
  );

  return (
    <ShopContext.Provider
      value={{
        wishlist,
        cart,
        isInWishlist,
        toggleWishlist,
        addToCart,
        removeFromCart,
        updateCartQuantity,
        clearCart,
        cartCount,
        cartSubtotal,
        isInitialized,
      }}
    >
      {children}
    </ShopContext.Provider>
  );
};

export const useShop = (): ShopContextType => {
  const context = useContext(ShopContext);
  if (!context) {
    throw new Error('useShop must be used within a ShopProvider');
  }
  return context;
};
