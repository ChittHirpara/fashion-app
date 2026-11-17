const mongoose = require('mongoose');

const cartItemSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: [true, 'Product reference is required'],
    },
    sku: {
      type: String,
      required: [true, 'Variant SKU is required'],
      trim: true,
    },
    variantId: {
      type: mongoose.Schema.Types.ObjectId,
      default: null,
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
      default: 1,
    },
    // Unit price stored in minor-units: Paise (1 INR = 100 paise)
    priceAtAddition: {
      type: Number,
      required: [true, 'Price at addition in paise is required'],
      min: [0, 'Price cannot be negative'],
      validate: {
        validator: Number.isInteger,
        message: 'Price must be an integer in paise',
      },
    },
    productSnapshot: {
      name: { type: String, default: '' },
      imageUrl: { type: String, default: '' },
      collectionName: { type: String, default: '' },
    },
    addedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    _id: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

cartItemSchema.virtual('priceInRupees').get(function () {
  return typeof this.priceAtAddition === 'number'
    ? Math.round(this.priceAtAddition / 100)
    : 0;
});

const cartSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User reference is required'],
      unique: true,
      index: true,
    },
    items: [cartItemSchema],
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

cartSchema.virtual('totalQuantity').get(function () {
  return this.items ? this.items.reduce((sum, item) => sum + item.quantity, 0) : 0;
});

const Cart = mongoose.model('Cart', cartSchema);

module.exports = Cart;
