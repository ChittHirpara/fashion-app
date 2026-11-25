// Shoplon Expo - Centralized Cart & Order Management Context
// Synchronizes cart state, quantity adjustment, coupon calculation, and order tracking
// Persisted across app restarts with AsyncStorage

import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Product, DEMO_POPULAR_PRODUCTS } from '../data/products';

export interface CartItem {
  id: string; // generated unique id: `${productId}-${colorName}-${size}`
  productId: string;
  title: string;
  brandName?: string;
  image: string;
  price: number;
  priceAfterDiscount?: number;
  color: {
    name: string;
    hex: string;
  };
  size: string;
  quantity: number;
}

export type OrderProcessStep = 'ordered' | 'processing' | 'packed' | 'shipped' | 'delivered' | 'canceled';

export interface ShoplonOrder {
  orderId: string;
  placedOn: string;
  status: OrderProcessStep;
  items: CartItem[];
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  deliveryAddress: {
    recipientName: string;
    street: string;
    cityStateZip: string;
    phone: string;
  };
  paymentMethod: {
    type: 'card' | 'apple_pay' | 'cod';
    label: string;
    last4?: string;
  };
}

interface CartContextType {
  items: CartItem[];
  addItem: (
    product: Product,
    options?: {
      color?: { name: string; hex: string };
      size?: string;
      quantity?: number;
    }
  ) => void;
  removeItem: (cartItemId: string) => void;
  updateQuantity: (cartItemId: string, delta: number) => void;
  setQuantity: (cartItemId: string, quantity: number) => void;
  clearCart: () => void;
  appliedCoupon: string | null;
  discountRate: number;
  applyCoupon: (code: string) => boolean;
  removeCoupon: () => void;
  subtotal: number;
  discountAmount: number;
  shippingFee: number;
  total: number;
  totalItems: number;
  orders: ShoplonOrder[];
  createOrder: (
    address?: {
      recipientName: string;
      street: string;
      cityStateZip: string;
      phone: string;
    },
    paymentMethod?: {
      type: 'card' | 'apple_pay' | 'cod';
      label: string;
      last4?: string;
    }
  ) => Promise<ShoplonOrder>;
  cancelOrder: (orderId: string) => void;
}

const CART_STORAGE_KEY = '@shoplon_cart_v1';
const ORDERS_STORAGE_KEY = '@shoplon_orders_v1';

// Seed demo orders for the Flutter OrderStatusCard view
const INITIAL_DEMO_ORDERS: ShoplonOrder[] = [
  {
    orderId: '982348',
    placedOn: 'Nov 20, 2026',
    status: 'processing',
    subtotal: 184.0,
    discount: 0,
    shipping: 0,
    total: 184.0,
    deliveryAddress: {
      recipientName: 'Alex Rivera',
      street: '742 Evergreen Terrace, Apt 4B',
      cityStateZip: 'Brooklyn, NY 11201',
      phone: '+1 (555) 234-5678',
    },
    paymentMethod: {
      type: 'card',
      label: 'Mastercard',
      last4: '4821',
    },
    items: [
      {
        id: '1-Brown-M',
        productId: '1',
        title: 'Sleeveless Tiered Dobby Mini Dress',
        brandName: "LILYS CLOTHES",
        image: 'https://i.imgur.com/CGCyp1d.png',
        price: 650.62,
        priceAfterDiscount: 399.99,
        color: { name: 'Brown', hex: '#6D4C41' },
        size: 'M',
        quantity: 1,
      },
      {
        id: '2-Navy-L',
        productId: '2',
        title: 'Printed Sleeveless Tie Detail Tiered Mini Dress',
        brandName: "LILYS CLOTHES",
        image: 'https://i.imgur.com/AkzWQuJ.png',
        price: 700.0,
        priceAfterDiscount: 450.0,
        color: { name: 'Navy', hex: '#1A237E' },
        size: 'L',
        quantity: 1,
      },
    ],
  },
  {
    orderId: '871924',
    placedOn: 'Nov 12, 2026',
    status: 'delivered',
    subtotal: 140.0,
    discount: 20.0,
    shipping: 0,
    total: 120.0,
    deliveryAddress: {
      recipientName: 'Alex Rivera',
      street: '742 Evergreen Terrace, Apt 4B',
      cityStateZip: 'Brooklyn, NY 11201',
      phone: '+1 (555) 234-5678',
    },
    paymentMethod: {
      type: 'apple_pay',
      label: 'Apple Pay',
    },
    items: [
      {
        id: '4-Black-M',
        productId: '4',
        title: 'Floral Summer Wrap Mini Skirt',
        brandName: "LILYS CLOTHES",
        image: 'https://i.imgur.com/q9oF9Yq.png',
        price: 140.0,
        priceAfterDiscount: undefined,
        color: { name: 'Black', hex: '#16161E' },
        size: 'M',
        quantity: 1,
      },
    ],
  },
];

// Seed initial cart demo items if fresh app start
const INITIAL_CART_ITEMS: CartItem[] = [
  {
    id: '1-Brown-M',
    productId: '1',
    title: 'Sleeveless Tiered Dobby Mini Dress',
    brandName: "LILYS CLOTHES",
    image: 'https://i.imgur.com/CGCyp1d.png',
    price: 650.62,
    priceAfterDiscount: 399.99,
    color: { name: 'Brown', hex: '#6D4C41' },
    size: 'M',
    quantity: 1,
  },
  {
    id: '3-Cream-S',
    productId: '3',
    title: 'Casual Summer V-Neck Short Sleeve',
    brandName: "LILYS CLOTHES",
    image: 'https://i.imgur.com/J7mGZ12.png',
    price: 320.0,
    priceAfterDiscount: 240.0,
    color: { name: 'Cream', hex: '#E2DEC6' },
    size: 'S',
    quantity: 2,
  },
];

const CartContext = createContext<CartContextType | null>(null);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<CartItem[]>(INITIAL_CART_ITEMS);
  const [orders, setOrders] = useState<ShoplonOrder[]>(INITIAL_DEMO_ORDERS);
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [discountRate, setDiscountRate] = useState<number>(0);

  // Load from AsyncStorage on mount
  useEffect(() => {
    (async () => {
      try {
        const storedCart = await AsyncStorage.getItem(CART_STORAGE_KEY);
        if (storedCart) {
          const parsed = JSON.parse(storedCart);
          if (Array.isArray(parsed)) {
            setItems(parsed);
          }
        }
        const storedOrders = await AsyncStorage.getItem(ORDERS_STORAGE_KEY);
        if (storedOrders) {
          const parsed = JSON.parse(storedOrders);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setOrders(parsed);
          }
        }
      } catch (err) {
        console.warn('Error loading cart/orders storage:', err);
      }
    })();
  }, []);

  // Persist cart helper
  const persistCart = (newItems: CartItem[]) => {
    AsyncStorage.setItem(CART_STORAGE_KEY, JSON.stringify(newItems)).catch((err) => {
      console.warn('Error saving cart to storage:', err);
    });
  };

  // Persist orders helper
  const persistOrders = (newOrders: ShoplonOrder[]) => {
    AsyncStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(newOrders)).catch((err) => {
      console.warn('Error saving orders to storage:', err);
    });
  };

  // Add Item with variant merging (functional update preserves batched multi-item adds)
  const addItem = (
    product: Product,
    options?: {
      color?: { name: string; hex: string };
      size?: string;
      quantity?: number;
    }
  ) => {
    const selectedColor = options?.color || { name: 'Brown', hex: '#6D4C41' };
    const selectedSize = options?.size || 'M';
    const addQty = options?.quantity || 1;
    const variantId = `${product.id}-${selectedColor.name}-${selectedSize}`;

    setItems((prevItems) => {
      const existingIndex = prevItems.findIndex((i) => i.id === variantId);
      let updated: CartItem[];

      if (existingIndex > -1) {
        updated = prevItems.map((item, index) =>
          index === existingIndex ? { ...item, quantity: item.quantity + addQty } : item
        );
      } else {
        const newItem: CartItem = {
          id: variantId,
          productId: product.id,
          title: product.title,
          brandName: product.brandName || "LILYS CLOTHES",
          image: product.image,
          price: product.price,
          priceAfterDiscount: product.priceAfterDiscount,
          color: selectedColor,
          size: selectedSize,
          quantity: addQty,
        };
        updated = [newItem, ...prevItems];
      }

      persistCart(updated);
      return updated;
    });
  };

  const removeItem = (cartItemId: string) => {
    setItems((prevItems) => {
      const updated = prevItems.filter((item) => item.id !== cartItemId);
      persistCart(updated);
      return updated;
    });
  };

  const updateQuantity = (cartItemId: string, delta: number) => {
    setItems((prevItems) => {
      const updated = prevItems
        .map((item) => {
          if (item.id === cartItemId) {
            const newQty = item.quantity + delta;
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter((item): item is CartItem => item !== null);

      persistCart(updated);
      return updated;
    });
  };

  const setQuantity = (cartItemId: string, quantity: number) => {
    if (quantity <= 0) {
      removeItem(cartItemId);
      return;
    }
    setItems((prevItems) => {
      const updated = prevItems.map((item) =>
        item.id === cartItemId ? { ...item, quantity } : item
      );
      persistCart(updated);
      return updated;
    });
  };

  const clearCart = () => {
    setItems([]);
    persistCart([]);
    setAppliedCoupon(null);
    setDiscountRate(0);
  };

  const applyCoupon = (code: string): boolean => {
    const normalized = code.trim().toUpperCase();
    if (normalized === 'SHOPLON20' || normalized === 'SAVE20' || normalized === 'LUXE20') {
      setAppliedCoupon(normalized);
      setDiscountRate(0.2); // 20% discount
      return true;
    } else if (normalized === 'WELCOME10') {
      setAppliedCoupon(normalized);
      setDiscountRate(0.1); // 10% discount
      return true;
    }
    return false;
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    setDiscountRate(0);
  };

  // Calculations
  const subtotal = items.reduce((sum, item) => {
    const unitPrice = item.priceAfterDiscount ?? item.price;
    return sum + unitPrice * item.quantity;
  }, 0);

  const discountAmount = subtotal * discountRate;
  const shippingFee = subtotal > 100 || subtotal === 0 ? 0 : 15.0;
  const total = Math.max(0, subtotal - discountAmount + shippingFee);
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);

  // Place a new Order
  const createOrder = async (
    address?: {
      recipientName: string;
      street: string;
      cityStateZip: string;
      phone: string;
    },
    paymentMethod?: {
      type: 'card' | 'apple_pay' | 'cod';
      label: string;
      last4?: string;
    }
  ): Promise<ShoplonOrder> => {
    const now = new Date();
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const formattedDate = `${months[now.getMonth()]} ${now.getDate()}, ${now.getFullYear()}`;
    const randomOrderId = Math.floor(100000 + Math.random() * 900000).toString();

    const newOrder: ShoplonOrder = {
      orderId: randomOrderId,
      placedOn: formattedDate,
      status: 'ordered',
      items: [...items],
      subtotal,
      discount: discountAmount,
      shipping: shippingFee,
      total,
      deliveryAddress: address || {
        recipientName: 'Alex Rivera',
        street: '742 Evergreen Terrace, Apt 4B',
        cityStateZip: 'Brooklyn, NY 11201',
        phone: '+1 (555) 234-5678',
      },
      paymentMethod: paymentMethod || {
        type: 'card',
        label: 'Mastercard',
        last4: '4821',
      },
    };

    setOrders((prevOrders) => {
      const updatedOrders = [newOrder, ...prevOrders];
      persistOrders(updatedOrders);
      return updatedOrders;
    });
    clearCart();

    return newOrder;
  };

  const cancelOrder = (orderId: string) => {
    setOrders((prevOrders) => {
      const updated = prevOrders.map((order) =>
        order.orderId === orderId ? { ...order, status: 'canceled' as const } : order
      );
      persistOrders(updated);
      return updated;
    });
  };

  return (
    <CartContext.Provider
      value={{
        items,
        addItem,
        removeItem,
        updateQuantity,
        setQuantity,
        clearCart,
        appliedCoupon,
        discountRate,
        applyCoupon,
        removeCoupon,
        subtotal,
        discountAmount,
        shippingFee,
        total,
        totalItems,
        orders,
        createOrder,
        cancelOrder,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
