import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Product, CartItem, CartSummary, WishlistItem } from '../types/shop';
import { wishlistService } from '../services/wishlistService';
import { cartService } from '../services/cartService';
import { getAuthToken } from '../services/tokenStorage';
import { useAuth } from './AuthContext';

const STORAGE_KEYS = {
  WISHLIST: '@rewear_shop_wishlist_v1',
  CART: '@rewear_shop_cart_v1',
  CART_SUMMARY: '@rewear_shop_cart_summary_v1',
};

const DEFAULT_SUMMARY: CartSummary = {
  subtotal: 0,
  subtotalInPaise: 0,
  deliveryFee: 0,
  deliveryFeeInPaise: 0,
  isDeliveryFree: true,
  freeDeliveryThreshold: 3000,
  freeDeliveryThresholdInPaise: 300000,
  discount: 0,
  discountInPaise: 0,
  total: 0,
  totalInPaise: 0,
  itemCount: 0,
  warnings: [],
};

interface ShopContextType {
  wishlist: Product[];
  wishlistItems: WishlistItem[];
  cart: CartItem[];
  cartSummary: CartSummary;
  isInWishlist: (productId: string) => boolean;
  toggleWishlist: (product: Product) => Promise<boolean>;
  addToWishlist: (productId: string) => Promise<boolean>;
  removeFromWishlist: (productId: string) => Promise<boolean>;
  addToCart: (
    product: Product,
    size?: string,
    color?: string,
    quantity?: number,
    sku?: string,
    variantId?: string | null
  ) => Promise<{ success: boolean; message?: string }>;
  removeFromCart: (itemIdOrProductId: string, size?: string) => Promise<void>;
  updateCartQuantity: (
    itemIdOrProductId: string,
    sizeOrQuantity: string | number,
    quantity?: number
  ) => Promise<{ success: boolean; message?: string }>;
  moveToWishlist: (item: CartItem) => Promise<void>;
  clearCart: () => Promise<void>;
  refreshShopState: () => Promise<void>;
  cartCount: number;
  cartSubtotal: number;
  cartDeliveryFee: number;
  cartTotal: number;
  isDeliveryFree: boolean;
  freeDeliveryThreshold: number;
  isInitialized: boolean;
  isLoading: boolean;
}

const ShopContext = createContext<ShopContextType | undefined>(undefined);

export const ShopProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { user } = useAuth();
  const [wishlist, setWishlist] = useState<Product[]>([]);
  const [wishlistItems, setWishlistItems] = useState<WishlistItem[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartSummary, setCartSummary] = useState<CartSummary>(DEFAULT_SUMMARY);
  const [isInitialized, setIsInitialized] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Helper to persist local cache
  const persistState = async (newWishlist: Product[], newCart: CartItem[], newSummary?: CartSummary) => {
    try {
      await Promise.all([
        AsyncStorage.setItem(STORAGE_KEYS.WISHLIST, JSON.stringify(newWishlist)),
        AsyncStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(newCart)),
        newSummary ? AsyncStorage.setItem(STORAGE_KEYS.CART_SUMMARY, JSON.stringify(newSummary)) : Promise.resolve(),
      ]);
    } catch (e) {
      console.warn('[ShopContext] Error writing cache to AsyncStorage:', e);
    }
  };

  // Helper to calculate fallback client summary
  const computeClientSummary = (items: CartItem[]): CartSummary => {
    const subtotal = items.reduce(
      (sum, item) => sum + (item.price || item.product.price) * item.quantity,
      0
    );
    const subtotalInPaise = subtotal * 100;
    const isFree = subtotal >= 3000 || subtotal === 0;
    const deliveryFee = isFree ? 0 : 490;
    const total = subtotal + deliveryFee;
    const count = items.reduce((sum, item) => sum + item.quantity, 0);

    return {
      subtotal,
      subtotalInPaise,
      deliveryFee,
      deliveryFeeInPaise: deliveryFee * 100,
      isDeliveryFree: isFree,
      freeDeliveryThreshold: 3000,
      freeDeliveryThresholdInPaise: 300000,
      discount: 0,
      discountInPaise: 0,
      total,
      totalInPaise: total * 100,
      itemCount: count,
      warnings: [],
    };
  };

  /**
   * Sync shopping state with backend when authenticated, or restore from local cache
   */
  const refreshShopState = useCallback(async () => {
    try {
      const token = await getAuthToken();

      if (token) {
        setIsLoading(true);
        // Authenticated: load from real MongoDB API
        const [wishRes, cartRes] = await Promise.allSettled([
          wishlistService.getWishlist(),
          cartService.getCart(),
        ]);

        if (wishRes.status === 'fulfilled' && wishRes.value.success) {
          const prods = wishRes.value.items
            .filter((item) => item.product != null)
            .map((item) => item.product);
          setWishlist(prods);
          setWishlistItems(wishRes.value.items);
          await AsyncStorage.setItem(STORAGE_KEYS.WISHLIST, JSON.stringify(prods));
        }

        if (cartRes.status === 'fulfilled' && cartRes.value.success && cartRes.value.cart) {
          const serverItems = cartRes.value.cart.items || [];
          const serverSummary = cartRes.value.cart.summary || computeClientSummary(serverItems);
          setCart(serverItems);
          setCartSummary(serverSummary);
          await AsyncStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(serverItems));
          await AsyncStorage.setItem(STORAGE_KEYS.CART_SUMMARY, JSON.stringify(serverSummary));
        }
      } else {
        // Unauthenticated / Guest: read from AsyncStorage
        const [savedWishlist, savedCart, savedSummary] = await Promise.all([
          AsyncStorage.getItem(STORAGE_KEYS.WISHLIST),
          AsyncStorage.getItem(STORAGE_KEYS.CART),
          AsyncStorage.getItem(STORAGE_KEYS.CART_SUMMARY),
        ]);

        if (savedWishlist) {
          try {
            setWishlist(JSON.parse(savedWishlist));
          } catch (e) {}
        }
        if (savedCart) {
          try {
            const parsedCart: CartItem[] = JSON.parse(savedCart);
            setCart(parsedCart);
            if (savedSummary) {
              setCartSummary(JSON.parse(savedSummary));
            } else {
              setCartSummary(computeClientSummary(parsedCart));
            }
          } catch (e) {}
        }
      }
    } catch (err) {
      console.warn('[ShopContext] Failed to sync shop state:', err);
    } finally {
      setIsInitialized(true);
      setIsLoading(false);
    }
  }, []);

  // Auto-sync when auth state changes or on mount
  useEffect(() => {
    let isMounted = true;
    async function syncOnAuth() {
      if (user) {
        // If guest cart items exist, merge into user's cart on server
        const guestItems = cart.filter(
          (item) => item.id && item.id.startsWith('guest_')
        );
        if (guestItems.length > 0) {
          try {
            await cartService.mergeCart(guestItems);
          } catch (e) {
            console.warn('[ShopContext] Auto-merge error:', e);
          }
        }
      }
      if (isMounted) {
        await refreshShopState();
      }
    }

    syncOnAuth();

    return () => {
      isMounted = false;
    };
  }, [user, refreshShopState]);

  const isInWishlist = useCallback(
    (productId: string): boolean => {
      return wishlist.some(
        (item) => item.id === productId || (item as any)._id === productId
      );
    },
    [wishlist]
  );

  const addToWishlist = async (productId: string): Promise<boolean> => {
    try {
      const token = await getAuthToken();
      if (token) {
        const res = await wishlistService.addToWishlist(productId);
        if (res.success && res.items) {
          const prods = res.items.filter((i) => i.product != null).map((i) => i.product);
          setWishlist(prods);
          setWishlistItems(res.items);
          persistState(prods, cart, cartSummary);
          return true;
        }
      }
      return false;
    } catch (err) {
      console.warn('[ShopContext] Error adding to wishlist:', err);
      return false;
    }
  };

  const removeFromWishlist = async (productId: string): Promise<boolean> => {
    try {
      const token = await getAuthToken();
      if (token) {
        await wishlistService.removeFromWishlist(productId);
      }
      const nextWish = wishlist.filter(
        (item) => item.id !== productId && (item as any)._id !== productId
      );
      const nextWishItems = wishlistItems.filter(
        (item) => item.product?.id !== productId && item.product?._id !== productId
      );
      setWishlist(nextWish);
      setWishlistItems(nextWishItems);
      persistState(nextWish, cart, cartSummary);
      return true;
    } catch (err) {
      console.warn('[ShopContext] Error removing from wishlist:', err);
      return false;
    }
  };

  const toggleWishlist = async (product: Product): Promise<boolean> => {
    const prodId = product.id || (product as any)._id;
    const exists = isInWishlist(prodId);

    if (exists) {
      // Optimistic remove
      const nextWish = wishlist.filter(
        (item) => item.id !== prodId && (item as any)._id !== prodId
      );
      setWishlist(nextWish);
      persistState(nextWish, cart, cartSummary);

      try {
        const token = await getAuthToken();
        if (token) {
          await wishlistService.removeFromWishlist(prodId);
        }
      } catch (e) {
        console.warn('[ShopContext] Error syncing wishlist remove:', e);
      }
      return false;
    } else {
      // Optimistic add
      const nextWish = [product, ...wishlist];
      setWishlist(nextWish);
      persistState(nextWish, cart, cartSummary);

      try {
        const token = await getAuthToken();
        if (token) {
          const res = await wishlistService.addToWishlist(prodId);
          if (res.success && res.items) {
            const prods = res.items.filter((i) => i.product != null).map((i) => i.product);
            setWishlist(prods);
            setWishlistItems(res.items);
            persistState(prods, cart, cartSummary);
          }
        }
      } catch (e) {
        console.warn('[ShopContext] Error syncing wishlist add:', e);
      }
      return true;
    }
  };

  const addToCart = async (
    product: Product,
    size?: string,
    color?: string,
    quantity = 1,
    sku?: string,
    variantId?: string | null
  ): Promise<{ success: boolean; message?: string }> => {
    const prodId = product.id || (product as any)._id;
    const chosenSize = size || product.sizes[0] || 'Standard';
    const chosenColor = color || (product.colors && product.colors[0]?.name) || 'Standard';

    try {
      const token = await getAuthToken();

      if (token) {
        // Authenticated: call backend API
        const response = await cartService.addToCart({
          productId: prodId,
          sku,
          variantId,
          size: chosenSize,
          color: chosenColor,
          quantity,
        });

        if (response.success && response.cart) {
          const items = response.cart.items || [];
          const summary = response.cart.summary;
          setCart(items);
          setCartSummary(summary);
          persistState(wishlist, items, summary);
          return { success: true, message: response.message || 'Added to bag' };
        }
      } else {
        // Guest mode fallback
        const existingIndex = cart.findIndex(
          (item) =>
            (item.product.id === prodId || (item.product as any)._id === prodId) &&
            item.size.toUpperCase() === chosenSize.toUpperCase() &&
            item.color.toLowerCase() === chosenColor.toLowerCase()
        );

        let nextCart: CartItem[];
        if (existingIndex > -1) {
          nextCart = cart.map((item, idx) =>
            idx === existingIndex
              ? { ...item, quantity: item.quantity + quantity }
              : item
          );
        } else {
          const newItem: CartItem = {
            id: `guest_${Date.now()}_${Math.random().toString(36).substring(7)}`,
            product,
            sku: sku || `SKU-${prodId}-${chosenSize}`,
            size: chosenSize,
            color: chosenColor,
            quantity,
            price: product.price,
            priceInPaise: product.priceInPaise || product.price * 100,
          };
          nextCart = [newItem, ...cart];
        }

        const summary = computeClientSummary(nextCart);
        setCart(nextCart);
        setCartSummary(summary);
        persistState(wishlist, nextCart, summary);
        return { success: true, message: 'Added to bag' };
      }
    } catch (err: any) {
      const message = err.message || 'Could not add to bag';
      return { success: false, message };
    }

    return { success: true };
  };

  const updateCartQuantity = async (
    itemIdOrProductId: string,
    sizeOrQuantity: string | number,
    maybeQuantity?: number
  ): Promise<{ success: boolean; message?: string }> => {
    let targetItemId = itemIdOrProductId;
    let newQty: number;

    if (typeof sizeOrQuantity === 'number') {
      newQty = sizeOrQuantity;
    } else {
      // Legacy signature: updateCartQuantity(productId, size, quantity)
      const found = cart.find(
        (item) =>
          (item.product.id === itemIdOrProductId || (item.product as any)._id === itemIdOrProductId) &&
          item.size === sizeOrQuantity
      );
      if (found) {
        targetItemId = (found.id || found._id || '') as string;
      }
      newQty = maybeQuantity || 1;
    }

    if (newQty <= 0) {
      await removeFromCart(targetItemId);
      return { success: true };
    }

    try {
      const token = await getAuthToken();

      if (token && targetItemId && !targetItemId.startsWith('guest_')) {
        const response = await cartService.updateCartItem(targetItemId, newQty);
        if (response.success && response.cart) {
          const items = response.cart.items || [];
          const summary = response.cart.summary;
          setCart(items);
          setCartSummary(summary);
          persistState(wishlist, items, summary);
          return { success: true };
        }
      } else {
        const nextCart = cart.map((item) =>
          (item.id === targetItemId || item._id === targetItemId)
            ? { ...item, quantity: newQty }
            : item
        );
        const summary = computeClientSummary(nextCart);
        setCart(nextCart);
        setCartSummary(summary);
        persistState(wishlist, nextCart, summary);
        return { success: true };
      }
    } catch (err: any) {
      return { success: false, message: err.message || 'Unable to update quantity' };
    }

    return { success: true };
  };

  const removeFromCart = async (itemIdOrProductId: string, size?: string): Promise<void> => {
    try {
      const token = await getAuthToken();

      // Find item to get its real ID
      const targetItem = cart.find(
        (item) =>
          item.id === itemIdOrProductId ||
          item._id === itemIdOrProductId ||
          ((item.product.id === itemIdOrProductId || (item.product as any)._id === itemIdOrProductId) &&
            (!size || item.size === size))
      );

      const realItemId = targetItem ? (targetItem.id || targetItem._id) : itemIdOrProductId;

      if (token && realItemId && !realItemId.toString().startsWith('guest_')) {
        const response = await cartService.removeCartItem(realItemId.toString());
        if (response.success && response.cart) {
          const items = response.cart.items || [];
          const summary = response.cart.summary;
          setCart(items);
          setCartSummary(summary);
          persistState(wishlist, items, summary);
          return;
        }
      }

      // Local fallback
      const nextCart = cart.filter(
        (item) =>
          item.id !== realItemId &&
          item._id !== realItemId &&
          !(
            (item.product.id === itemIdOrProductId || (item.product as any)._id === itemIdOrProductId) &&
            (!size || item.size === size)
          )
      );

      const summary = computeClientSummary(nextCart);
      setCart(nextCart);
      setCartSummary(summary);
      persistState(wishlist, nextCart, summary);
    } catch (err) {
      console.warn('[ShopContext] Error removing from cart:', err);
    }
  };

  const moveToWishlist = async (cartItem: CartItem): Promise<void> => {
    try {
      // 1. Add product to wishlist
      await addToWishlist(cartItem.product.id || (cartItem.product as any)._id);
      // 2. Remove item from cart
      const itemId = (cartItem.id || cartItem._id || '') as string;
      await removeFromCart(itemId, cartItem.size);
    } catch (err) {
      console.warn('[ShopContext] Error moving item to wishlist:', err);
    }
  };

  const clearCart = async (): Promise<void> => {
    try {
      const token = await getAuthToken();
      if (token) {
        await cartService.clearCart();
      }
      setCart([]);
      setCartSummary(DEFAULT_SUMMARY);
      persistState(wishlist, [], DEFAULT_SUMMARY);
    } catch (err) {
      console.warn('[ShopContext] Error clearing cart:', err);
    }
  };

  const cartCount = cartSummary.itemCount || cart.reduce((total, item) => total + item.quantity, 0);
  const cartSubtotal = cartSummary.subtotal || cart.reduce((sum, item) => sum + (item.price || item.product.price) * item.quantity, 0);
  const cartDeliveryFee = cartSummary.deliveryFee;
  const cartTotal = cartSummary.total || (cartSubtotal + cartDeliveryFee);

  return (
    <ShopContext.Provider
      value={{
        wishlist,
        wishlistItems,
        cart,
        cartSummary,
        isInWishlist,
        toggleWishlist,
        addToWishlist,
        removeFromWishlist,
        addToCart,
        removeFromCart,
        updateCartQuantity,
        moveToWishlist,
        clearCart,
        refreshShopState,
        cartCount,
        cartSubtotal,
        cartDeliveryFee,
        cartTotal,
        isDeliveryFree: cartSummary.isDeliveryFree,
        freeDeliveryThreshold: cartSummary.freeDeliveryThreshold,
        isInitialized,
        isLoading,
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
