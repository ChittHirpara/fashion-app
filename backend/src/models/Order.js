const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: [true, 'Product reference is required'],
    },
    productName: {
      type: String,
      required: [true, 'Product name snapshot is required'],
      trim: true,
    },
    productImage: {
      type: String,
      default: '',
    },
    sku: {
      type: String,
      required: [true, 'Variant SKU is required'],
      trim: true,
    },
    size: {
      type: String,
      required: [true, 'Size is required'],
      trim: true,
    },
    color: {
      type: String,
      required: [true, 'Color is required'],
      trim: true,
    },
    quantity: {
      type: Number,
      required: [true, 'Quantity is required'],
      min: [1, 'Quantity must be at least 1'],
      validate: {
        validator: Number.isInteger,
        message: 'Quantity must be an integer',
      },
    },
    // Minor-units: Paise (1 INR = 100 paise)
    unitPrice: {
      type: Number,
      required: [true, 'Unit price in paise is required'],
      min: [0, 'Unit price cannot be negative'],
      validate: {
        validator: Number.isInteger,
        message: 'Unit price must be an integer represented in paise',
      },
    },
    totalPrice: {
      type: Number,
      required: [true, 'Total price in paise is required'],
      min: [0, 'Total price cannot be negative'],
      validate: {
        validator: Number.isInteger,
        message: 'Total price must be an integer represented in paise',
      },
    },
  },
  { _id: true }
);

const orderShippingAddressSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: [true, 'Recipient full name is required'],
      trim: true,
    },
    phoneNumber: {
      type: String,
      required: [true, 'Contact phone number is required'],
      trim: true,
    },
    addressLine: {
      type: String,
      required: [true, 'Delivery street address is required'],
      trim: true,
    },
    city: {
      type: String,
      required: [true, 'City is required'],
      trim: true,
    },
    state: {
      type: String,
      required: [true, 'State is required'],
      trim: true,
    },
    postalCode: {
      type: String,
      required: [true, 'Postal PIN code is required'],
      trim: true,
    },
    country: {
      type: String,
      default: 'India',
      trim: true,
    },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User reference is required'],
      index: true,
    },
    orderNumber: {
      type: String,
      required: [true, 'Order number is required'],
      unique: true,
      uppercase: true,
      trim: true,
      index: true,
    },
    items: {
      type: [orderItemSchema],
      required: [true, 'Order items are required'],
      validate: {
        validator: function (v) {
          return Array.isArray(v) && v.length > 0;
        },
        message: 'Order must contain at least one item',
      },
    },
    shippingAddress: {
      type: orderShippingAddressSchema,
      required: [true, 'Shipping address is required'],
    },
    // Amounts in paise
    subtotal: {
      type: Number,
      required: [true, 'Subtotal in paise is required'],
      min: 0,
      validate: {
        validator: Number.isInteger,
        message: 'Subtotal must be an integer in paise',
      },
    },
    deliveryFee: {
      type: Number,
      required: [true, 'Delivery fee in paise is required'],
      min: 0,
      default: 0,
      validate: {
        validator: Number.isInteger,
        message: 'Delivery fee must be an integer in paise',
      },
    },
    discount: {
      type: Number,
      default: 0,
      min: 0,
      validate: {
        validator: Number.isInteger,
        message: 'Discount must be an integer in paise',
      },
    },
    totalAmount: {
      type: Number,
      required: [true, 'Total amount in paise is required'],
      min: 0,
      validate: {
        validator: Number.isInteger,
        message: 'Total amount must be an integer in paise',
      },
    },
    paymentMethod: {
      type: String,
      enum: ['razorpay', 'demo', 'cod'],
      default: 'razorpay',
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'paid', 'failed', 'refunded'],
      default: 'pending',
      index: true,
    },
    orderStatus: {
      type: String,
      enum: ['placed', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'],
      default: 'placed',
      index: true,
    },
    razorpayOrderId: {
      type: String,
      default: null,
      index: true,
    },
    razorpayPaymentId: {
      type: String,
      default: null,
    },
    razorpaySignature: {
      type: String,
      default: null,
    },
    paidAt: {
      type: Date,
      default: null,
    },
    cancelledAt: {
      type: Date,
      default: null,
    },
    cancellationReason: {
      type: String,
      default: null,
      trim: true,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

orderSchema.virtual('subtotalInRupees').get(function () {
  return typeof this.subtotal === 'number' ? Math.round(this.subtotal / 100) : 0;
});

orderSchema.virtual('deliveryFeeInRupees').get(function () {
  return typeof this.deliveryFee === 'number' ? Math.round(this.deliveryFee / 100) : 0;
});

orderSchema.virtual('discountInRupees').get(function () {
  return typeof this.discount === 'number' ? Math.round(this.discount / 100) : 0;
});

orderSchema.virtual('totalAmountInRupees').get(function () {
  return typeof this.totalAmount === 'number' ? Math.round(this.totalAmount / 100) : 0;
});

const Order = mongoose.model('Order', orderSchema);

module.exports = Order;
