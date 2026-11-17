export interface Address {
  _id?: string;
  fullName: string;
  phoneNumber: string;
  addressLine: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isDefault?: boolean;
}

export interface OrderItem {
  _id?: string;
  product: string;
  productName: string;
  productImage: string;
  sku: string;
  size: string;
  color: string;
  quantity: number;
  unitPrice: number; // in paise
  totalPrice: number; // in paise
}

export type OrderStatus =
  | 'placed'
  | 'confirmed'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded';

export type PaymentMethod = 'razorpay' | 'demo' | 'cod';

export interface Order {
  _id: string;
  id?: string;
  user: string;
  orderNumber: string;
  items: OrderItem[];
  shippingAddress: Address;
  subtotal: number; // paise
  deliveryFee: number; // paise
  discount: number; // paise
  totalAmount: number; // paise
  subtotalInRupees?: number;
  deliveryFeeInRupees?: number;
  totalAmountInRupees?: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  razorpayOrderId?: string | null;
  razorpayPaymentId?: string | null;
  razorpaySignature?: string | null;
  paidAt?: string | null;
  cancelledAt?: string | null;
  cancellationReason?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateOrderPayload {
  shippingAddress: Address;
  paymentMethod?: PaymentMethod;
  items?: any[];
}

export interface RazorpayOrderResponse {
  success: boolean;
  orderId: string;
  orderNumber: string;
  razorpayOrderId: string;
  amount: number;
  amountInRupees: number;
  currency: string;
  keyId: string;
  isDemo: boolean;
  order: Order;
}

export interface VerifyPaymentPayload {
  orderId?: string;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  razorpaySignature?: string;
  isDemo?: boolean;
}
