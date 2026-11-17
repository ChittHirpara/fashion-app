const mongoose = require('mongoose');

const colorSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Color name is required'],
      trim: true,
    },
    hex: {
      type: String,
      required: [true, 'Color hex code is required'],
      match: [/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/, 'Please provide a valid hex color code'],
      trim: true,
    },
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
      maxlength: [140, 'Product name cannot exceed 140 characters'],
    },
    slug: {
      type: String,
      required: [true, 'Product slug is required'],
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    description: {
      type: String,
      required: [true, 'Product description is required'],
      trim: true,
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    subtitle: {
      type: String,
      trim: true,
      maxlength: [200, 'Subtitle cannot exceed 200 characters'],
    },
    // Monetary value stored in minor-units: Paise (1 INR = 100 Paise)
    // E.g., ₹9,490 = 949000 paise
    price: {
      type: Number,
      required: [true, 'Product price in paise is required'],
      min: [0, 'Price cannot be negative'],
      validate: {
        validator: Number.isInteger,
        message: 'Price must be an integer represented in paise',
      },
    },
    compareAtPrice: {
      type: Number,
      min: [0, 'Compare-at price cannot be negative'],
      validate: {
        validator: function (val) {
          return val === undefined || val === null || Number.isInteger(val);
        },
        message: 'Compare-at price must be an integer represented in paise',
      },
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      lowercase: true,
      trim: true,
      enum: {
        values: ['men', 'women', 'clothing', 'shoes', 'accessories'],
        message: '{VALUE} is not an authorized category',
      },
    },
    subcategory: {
      type: String,
      required: [true, 'Subcategory is required'],
      lowercase: true,
      trim: true,
      enum: {
        values: [
          't-shirts',
          'shirts',
          'trousers',
          'jeans',
          'jackets',
          'dresses',
          'skirts',
          'sneakers',
          'formal-shoes',
          'bags',
          'accessories',
        ],
        message: '{VALUE} is not an authorized subcategory',
      },
    },
    gender: {
      type: String,
      required: [true, 'Gender classification is required'],
      enum: {
        values: ['men', 'women', 'unisex'],
        message: '{VALUE} is not a valid gender classification',
      },
      default: 'unisex',
    },
    images: {
      type: [String],
      required: [true, 'At least one product image is required'],
      validate: {
        validator: function (arr) {
          return (
            Array.isArray(arr) &&
            arr.length > 0 &&
            arr.every(
              (url) =>
                typeof url === 'string' &&
                (url.startsWith('http://') ||
                  url.startsWith('https://') ||
                  url.startsWith('/uploads/'))
            )
          );
        },
        message: 'Please provide valid image URLs for this piece',
      },
    },
    colors: {
      type: [colorSchema],
      default: [],
    },
    sizes: {
      type: [String],
      required: [true, 'At least one size specification is required'],
      validate: {
        validator: function (arr) {
          return Array.isArray(arr) && arr.length > 0;
        },
        message: 'Please provide at least one available size',
      },
    },
    stock: {
      type: Number,
      required: [true, 'Stock inventory level is required'],
      min: [0, 'Stock cannot be negative'],
      default: 0,
      validate: {
        validator: Number.isInteger,
        message: 'Stock must be an integer value',
      },
    },
    collectionName: {
      type: String,
      trim: true,
      default: 'Quiet Luxury',
    },
    composition: {
      type: String,
      trim: true,
    },
    care: {
      type: String,
      trim: true,
    },
    isFeatured: {
      type: Boolean,
      default: false,
      index: true,
    },
    isNewArrival: {
      type: Boolean,
      default: false,
      index: true,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    matchedWardrobePieces: {
      type: [String],
      default: [],
    },
    isSeedData: {
      type: Boolean,
      default: false,
      index: true,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Virtual for rupee conversion
productSchema.virtual('priceInRupees').get(function () {
  return typeof this.price === 'number' ? Math.round(this.price / 100) : 0;
});

productSchema.virtual('compareAtPriceInRupees').get(function () {
  return typeof this.compareAtPrice === 'number'
    ? Math.round(this.compareAtPrice / 100)
    : null;
});

productSchema.virtual('imageUrl').get(function () {
  return this.images && this.images.length > 0 ? this.images[0] : '';
});

productSchema.virtual('inStock').get(function () {
  return this.stock > 0;
});

// Pre-save slug generator if not provided
productSchema.pre('validate', function (next) {
  if (this.name && !this.slug) {
    this.slug = this.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '');
  }
  next();
});

// Text index for robust search
productSchema.index(
  {
    name: 'text',
    description: 'text',
    subcategory: 'text',
    category: 'text',
    'colors.name': 'text',
  },
  {
    weights: {
      name: 10,
      subcategory: 6,
      category: 4,
      'colors.name': 3,
      description: 1,
    },
    name: 'ProductTextSearchIndex',
  }
);

// Compound query indexes for high performance
productSchema.index({ isActive: 1, category: 1, subcategory: 1 });
productSchema.index({ isActive: 1, gender: 1 });
productSchema.index({ isActive: 1, price: 1 });
productSchema.index({ isActive: 1, isFeatured: 1, createdAt: -1 });
productSchema.index({ isActive: 1, isNewArrival: 1, createdAt: -1 });
productSchema.index({ isActive: 1, stock: 1 });

const Product = mongoose.model('Product', productSchema);

module.exports = Product;
