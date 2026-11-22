# Phase 7: Shoplon Shopping Bag, Cart & Checkout — Source Code Mapping

## 1. Executive Summary & Source Code Audit

In Phase 7, we migrate the Shoplon Shopping Bag, Cart, Checkout, and Order Status components from the original Flutter codebase (`flutter-source-reference/`) to React Native + Expo Router (`shoplon-expo/`).

### Source Repository Audit & Public Template Disclosure
An in-depth analysis of the source Flutter repository reveals:
1. **Cart Screen (`lib/screens/checkout/views/cart_screen.dart`)**:
   - The public repository wraps `BuyFullKit(images: ["assets/screens/Cart_1.png", ...])` as a commercial teaser.
   - However, the visual designs in `assets/screens/Cart_1.png` through `Cart_6.png` define the complete Shoplon cart UI: cart item rows (thumbnail, brand, title, variant labels for color and size, unit price, quantity increment/decrement, and trash delete icon), promo coupon input box with apply button, comprehensive price breakdown (subtotal, shipping, discount, total), and bottom sticky checkout action.
2. **Order Components (`lib/components/order_status_card.dart` & `order_process.dart`)**:
   - Unlike the screen wrapper stubs, these two components are **fully implemented in Flutter source code**.
   - `OrderProgress`: A 5-stage progress indicator (`Ordered`, `Processing`, `Packed`, `Shipped`, `Delivered` / `Canceled`) with custom circle avatars, status-driven colors (success `#2ED573`, error `#EA5B5B`, divider color), and connecting status lines.
   - `OrderStatusCard`: A rounded card (`defaultBorderRadious = 12.0`) featuring order ID, placed-on date, miniRight arrow, divider, `OrderProgress` widget, and child products list.
3. **Orders Screen (`lib/screens/order/views/orders_screen.dart`)**:
   - Stubs to `BuyFullKit(images: ["assets/screens/Orders.png"])`.
   - The reference screenshots and `lib/components/order_status_card.dart` provide the complete architecture for the orders list and order tracking.
4. **Checkout & Address Navigation (`lib/route/router.dart` & `route_constants.dart`)**:
   - Defines routes: `cartScreenRoute`, `addressesScreenRoute`, `addNewAddressesScreenRoute`, `ordersScreenRoute`, `orderProcessingScreenRoute`, `orderDetailsScreenRoute`, `paymentMethodScreenRoute`, `thanksForOrderScreenRoute`.

---

## 2. Component & Screen Mapping Table

| Flutter Source Component / File | Purpose | Expo Target File | Implementation Status |
| :--- | :--- | :--- | :--- |
| `lib/screens/checkout/views/cart_screen.dart` | Shopping Bag screen with items, coupon, totals & checkout | `shoplon-expo/app/(tabs)/cart.tsx` | Full React Native implementation with quantity controls, coupon state, and empty view |
| `assets/screens/Cart_1.png` - `Cart_6.png` | Visual layout for cart items, variants, delete, & coupon | `shoplon-expo/src/components/cart/CartItemCard.tsx` & `CartCouponCard.tsx` | Recreated matching exact typography, colors, and layout |
| `lib/components/cart_button.dart` | Two-tone 64dp bottom bar with split price and action | `shoplon-expo/src/components/product/ProductCartButton.tsx` | Migrated in Phase 6, leveraged in cart & checkout |
| `lib/screens/product/views/added_to_cart_message_screen.dart` | Added to cart confirmation popup dialog | `shoplon-expo/src/components/product/AddedToCartModal.tsx` | Migrated in Phase 6, wired to `CartContext` |
| `lib/components/order_process.dart` | 5-step order progress timeline | `shoplon-expo/src/components/order/OrderProcess.tsx` | Exact 1:1 Dart-to-TSX port (`Ordered`, `Processing`, `Packed`, `Shipped`, `Delivered`/`Canceled`) |
| `lib/components/order_status_card.dart` | Card container with Order ID, date, arrow, and timeline | `shoplon-expo/src/components/order/OrderStatusCard.tsx` | Exact 1:1 Dart-to-TSX port with collapsible product thumbnails |
| `lib/screens/order/views/orders_screen.dart` | Order history & live status tracking screen | `shoplon-expo/app/orders.tsx` | Clean screen rendering past and active `OrderStatusCard`s |
| `assets/screens/Shipping information.png` / checkout routes | Order review, shipping address, and payment method selection | `shoplon-expo/app/checkout.tsx` | Review screen with address selection, payment mock, and order placement |
| N/A (State Management) | Centralized cart & order persistence | `shoplon-expo/src/context/CartContext.tsx` | TypeScript React Context + AsyncStorage (`@shoplon_cart_v1`, `@shoplon_orders_v1`) |

---

## 3. Data Structure & State Architecture

### 3.1 Cart Item Model
```typescript
export interface CartItem {
  id: string; // generated unique id: `${productId}-${color}-${size}`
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
```

### 3.2 Order Model
```typescript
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
```

---

## 4. Visual Identity & Design Tokens Applied
- **Primary Color**: `#7B61FF` (Shoplon Electric Purple)
- **Success Color**: `#2ED573` (Flutter `successColor` for completed progress steps)
- **Warning Color**: `#FFBE21`
- **Error Color**: `#EA5B5B` (Flutter `errorColor` for canceled status)
- **Backgrounds**: Light: `#FFFFFF` / `#F8F8F9`, Dark: `#101015` / `#1C1C25`
- **Divider Color**: Light: `#E8E8E9`, Dark: `rgba(255, 255, 255, 0.08)`
- **Border Radius**: `defaultBorderRadious = 12.0`
- **Typography**: Grandis Extended for prices/branding, Plus Jakarta Display for copy.
