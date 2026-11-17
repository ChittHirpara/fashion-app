const mongoose = require('mongoose');
const Product = require('../models/Product');
const Order = require('../models/Order');
const User = require('../models/User');

const DEFAULT_LOW_STOCK_THRESHOLD = 5;

/**
 * @desc    Get Admin Dashboard Overview & Analytics
 * @route   GET /api/admin/dashboard
 * @access  Private (Admin)
 */
exports.getDashboard = async (req, res, next) => {
  try {
    const threshold = parseInt(req.query.threshold, 10) || DEFAULT_LOW_STOCK_THRESHOLD;

    // Concurrently fetch counts
    const [
      totalProducts,
      activeProducts,
      totalOrders,
      pendingOrders,
      totalCustomers,
      productsWithStock,
      recentOrders,
      paidOrdersRevenue,
      ordersByStatusAgg,
      bestSellersAgg,
    ] = await Promise.all([
      Product.countDocuments(),
      Product.countDocuments({ isActive: true }),
      Order.countDocuments(),
      Order.countDocuments({ orderStatus: { $in: ['placed', 'confirmed', 'processing'] } }),
      User.countDocuments({ role: 'customer' }),
      // Products for low-stock calculation
      Product.find({ isActive: true }).select('name variants stock imageUrl collectionName'),
      // Recent 6 orders
      Order.find()
        .sort({ createdAt: -1 })
        .limit(6)
        .populate('user', 'fullName email')
        .lean(),
      // Verified revenue (paid orders only)
      Order.aggregate([
        { $match: { paymentStatus: 'paid' } },
        {
          $group: {
            _id: null,
            totalRevenuePaise: { $sum: '$totalAmount' },
            verifiedOrdersCount: { $sum: 1 },
          },
        },
      ]),
      // Orders by status
      Order.aggregate([
        {
          $group: {
            _id: '$orderStatus',
            count: { $sum: 1 },
          },
        },
      ]),
      // Best-selling items based on verified paid orders
      Order.aggregate([
        { $match: { paymentStatus: 'paid' } },
        { $unwind: '$items' },
        {
          $group: {
            _id: '$items.product',
            name: { $first: '$items.productName' },
            imageUrl: { $first: '$items.productImage' },
            unitsSold: { $sum: '$items.quantity' },
            totalRevenuePaise: { $sum: '$items.totalPrice' },
          },
        },
        { $sort: { unitsSold: -1 } },
        { $limit: 5 },
      ]),
    ]);

    // Calculate low stock and out of stock counts
    let lowStockCount = 0;
    let outOfStockCount = 0;
    const lowStockAlerts = [];

    productsWithStock.forEach((prod) => {
      let isProdLow = false;
      if (Array.isArray(prod.variants) && prod.variants.length > 0) {
        prod.variants.forEach((v) => {
          if (v.stock <= 0) {
            outOfStockCount++;
            isProdLow = true;
          } else if (v.stock <= threshold) {
            lowStockCount++;
            isProdLow = true;
          }
        });
      } else {
        if (prod.stock <= 0) outOfStockCount++;
        else if (prod.stock <= threshold) lowStockCount++;
      }

      if (isProdLow && lowStockAlerts.length < 5) {
        lowStockAlerts.push({
          productId: prod._id,
          name: prod.name,
          stock: prod.stock,
          imageUrl: prod.imageUrl,
        });
      }
    });

    // Format revenue in rupees
    const verifiedRevenuePaise = paidOrdersRevenue[0]?.totalRevenuePaise || 0;
    const verifiedRevenueRupees = Math.round(verifiedRevenuePaise / 100);

    // Format orders by status map
    const ordersByStatus = {
      placed: 0,
      confirmed: 0,
      processing: 0,
      shipped: 0,
      delivered: 0,
      cancelled: 0,
    };
    ordersByStatusAgg.forEach((item) => {
      if (ordersByStatus[item._id] !== undefined) {
        ordersByStatus[item._id] = item.count;
      }
    });

    const bestSellers = bestSellersAgg.map((item) => ({
      productId: item._id,
      name: item.name,
      imageUrl: item.imageUrl,
      unitsSold: item.unitsSold,
      revenueInRupees: Math.round(item.totalRevenuePaise / 100),
    }));

    res.status(200).json({
      success: true,
      stats: {
        totalProducts,
        activeProducts,
        totalOrders,
        pendingOrders,
        totalCustomers,
        lowStockCount,
        outOfStockCount,
        verifiedRevenue: verifiedRevenueRupees,
        verifiedRevenuePaise,
        ordersByStatus,
        bestSellers,
        lowStockAlerts,
      },
      recentOrders,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all products for admin with search & filters
 * @route   GET /api/admin/products
 * @access  Private (Admin)
 */
exports.getProducts = async (req, res, next) => {
  try {
    const { search, category, status, page = 1, limit = 20 } = req.query;

    const query = {};

    if (search) {
      query.$or = [
        { name: { $regex: search.trim(), $options: 'i' } },
        { 'variants.sku': { $regex: search.trim(), $options: 'i' } },
        { slug: { $regex: search.trim(), $options: 'i' } },
      ];
    }

    if (category && category !== 'all') {
      query.category = category.toLowerCase().trim();
    }

    if (status === 'active') {
      query.isActive = true;
    } else if (status === 'inactive') {
      query.isActive = false;
    }

    const currentPage = Math.max(1, parseInt(page, 10));
    const itemsPerPage = Math.max(1, Math.min(100, parseInt(limit, 10)));
    const skip = (currentPage - 1) * itemsPerPage;

    const [total, products] = await Promise.all([
      Product.countDocuments(query),
      Product.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(itemsPerPage)
        .lean(),
    ]);

    const formattedProducts = products.map((prod) => ({
      ...prod,
      id: prod._id.toString(),
      priceInRupees: Math.round(prod.price / 100),
      compareAtPriceInRupees: prod.compareAtPrice ? Math.round(prod.compareAtPrice / 100) : null,
      variantCount: prod.variants?.length || 0,
    }));

    res.status(200).json({
      success: true,
      count: formattedProducts.length,
      total,
      page: currentPage,
      totalPages: Math.ceil(total / itemsPerPage),
      products: formattedProducts,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create new product with variants
 * @route   POST /api/admin/products
 * @access  Private (Admin)
 */
exports.createProduct = async (req, res, next) => {
  try {
    const {
      name,
      description,
      subtitle,
      price, // can be in rupees or paise
      compareAtPrice,
      category,
      subcategory,
      gender = 'unisex',
      collectionName = 'Everyday Essentials',
      images = [],
      imageUrl,
      colors = [],
      sizes = [],
      variants = [],
      material,
      careInstructions,
      fitInformation,
      isFeatured = false,
      isNewArrival = true,
      isActive = true,
    } = req.body;

    if (!name || typeof name !== 'string' || name.trim().length === 0) {
      return res.status(400).json({ success: false, message: 'Product name is required' });
    }
    if (!description || typeof description !== 'string' || description.trim().length === 0) {
      return res.status(400).json({ success: false, message: 'Product description is required' });
    }
    if (price === undefined || isNaN(price) || price < 0) {
      return res.status(400).json({ success: false, message: 'Valid positive price is required' });
    }
    if (!category) {
      return res.status(400).json({ success: false, message: 'Category is required' });
    }

    // Convert price to paise if entered in rupees (standard threshold: < 100000 considered rupees)
    const priceInPaise = Number.isInteger(price) && price > 50000 ? price : Math.round(price * 100);
    const compareAtPaise = compareAtPrice ? Math.round(compareAtPrice * 100) : null;

    // Generate unique slug
    let baseSlug = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
    let slug = baseSlug;
    let count = 1;
    while (await Product.findOne({ slug })) {
      slug = `${baseSlug}-${count++}`;
    }

    const finalImages = Array.isArray(images) && images.length > 0 ? images : [imageUrl || 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=900&auto=format&fit=crop&q=80'];
    const finalColors = Array.isArray(colors) && colors.length > 0 ? colors : [{ name: 'Black', hex: '#111111' }];
    const finalSizes = Array.isArray(sizes) && sizes.length > 0 ? sizes : ['S', 'M', 'L'];

    // Generate variant matrix if not provided
    let finalVariants = [];
    if (Array.isArray(variants) && variants.length > 0) {
      finalVariants = variants.map((v) => ({
        sku: v.sku || `SKU-${slug.toUpperCase().slice(0, 8)}-${v.color?.toUpperCase().slice(0, 3)}-${v.size}`,
        color: v.color || finalColors[0].name,
        colorCode: v.colorCode || finalColors[0].hex,
        size: v.size || finalSizes[0],
        price: v.price && v.price > 50000 ? v.price : Math.round((v.price || price) * 100),
        stock: Math.max(0, parseInt(v.stock, 10) || 10),
        images: v.images || finalImages,
        isActive: v.isActive !== false,
      }));
    } else {
      // Auto-matrix
      finalColors.forEach((c) => {
        finalSizes.forEach((s) => {
          finalVariants.push({
            sku: `RW-${slug.toUpperCase().slice(0, 6)}-${c.name.toUpperCase().slice(0, 3)}-${s}`,
            color: c.name,
            colorCode: c.hex,
            size: s,
            price: priceInPaise,
            stock: 12,
            images: finalImages,
            isActive: true,
          });
        });
      });
    }

    const totalStock = finalVariants.reduce((sum, v) => sum + v.stock, 0);

    const product = await Product.create({
      name: name.trim(),
      slug,
      subtitle: subtitle || '',
      description: description.trim(),
      price: priceInPaise,
      compareAtPrice: compareAtPaise,
      category: category.toLowerCase().trim(),
      subcategory: subcategory ? subcategory.toLowerCase().trim() : '',
      gender,
      collectionName,
      imageUrl: finalImages[0],
      images: finalImages,
      colors: finalColors,
      sizes: finalSizes,
      variants: finalVariants,
      stock: totalStock,
      material: material || 'Organic Cotton & Silk Blend',
      careInstructions: careInstructions || 'Dry clean only to maintain silhouette structure.',
      fitInformation: fitInformation || 'Tailored architectural fit. Order your standard size.',
      isFeatured: !!isFeatured,
      isNewArrival: !!isNewArrival,
      isActive: isActive !== false,
    });

    res.status(201).json({
      success: true,
      message: 'Product created successfully',
      product,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update product details
 * @route   PATCH /api/admin/products/:id
 * @access  Private (Admin)
 */
exports.updateProduct = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid product identifier' });
    }

    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    const updates = req.body;

    if (updates.name !== undefined) product.name = updates.name.trim();
    if (updates.description !== undefined) product.description = updates.description.trim();
    if (updates.subtitle !== undefined) product.subtitle = updates.subtitle.trim();
    if (updates.category !== undefined) product.category = updates.category.toLowerCase().trim();
    if (updates.subcategory !== undefined) product.subcategory = updates.subcategory.toLowerCase().trim();
    if (updates.gender !== undefined) product.gender = updates.gender;
    if (updates.collectionName !== undefined) product.collectionName = updates.collectionName;
    if (updates.material !== undefined) product.material = updates.material;
    if (updates.careInstructions !== undefined) product.careInstructions = updates.careInstructions;
    if (updates.fitInformation !== undefined) product.fitInformation = updates.fitInformation;
    if (updates.isFeatured !== undefined) product.isFeatured = !!updates.isFeatured;
    if (updates.isNewArrival !== undefined) product.isNewArrival = !!updates.isNewArrival;
    if (updates.isActive !== undefined) product.isActive = !!updates.isActive;

    // Price conversion to paise
    if (updates.price !== undefined) {
      const priceVal = updates.price;
      product.price = Number.isInteger(priceVal) && priceVal > 50000 ? priceVal : Math.round(priceVal * 100);
    }
    if (updates.compareAtPrice !== undefined) {
      product.compareAtPrice = updates.compareAtPrice ? Math.round(updates.compareAtPrice * 100) : null;
    }

    if (Array.isArray(updates.images) && updates.images.length > 0) {
      product.images = updates.images;
      product.imageUrl = updates.images[0];
    }

    if (Array.isArray(updates.variants)) {
      product.variants = updates.variants;
      product.stock = product.variants.reduce((sum, v) => sum + (v.stock || 0), 0);
    }

    await product.save();

    res.status(200).json({
      success: true,
      message: 'Product updated successfully',
      product,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete or deactivate product
 * @route   DELETE /api/admin/products/:id
 * @access  Private (Admin)
 */
exports.deleteProduct = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { permanent = false } = req.query;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid product identifier' });
    }

    if (permanent === 'true') {
      await Product.findByIdAndDelete(id);
      return res.status(200).json({ success: true, message: 'Product permanently deleted' });
    } else {
      // Soft deactivate
      const product = await Product.findByIdAndUpdate(id, { isActive: false }, { new: true });
      if (!product) {
        return res.status(404).json({ success: false, message: 'Product not found' });
      }
      return res.status(200).json({
        success: true,
        message: 'Product deactivated and removed from active storefront',
        product,
      });
    }
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get inventory list of all variants
 * @route   GET /api/admin/inventory
 * @access  Private (Admin)
 */
exports.getInventory = async (req, res, next) => {
  try {
    const { search, status, threshold = DEFAULT_LOW_STOCK_THRESHOLD } = req.query;
    const parsedThreshold = parseInt(threshold, 10) || DEFAULT_LOW_STOCK_THRESHOLD;

    const products = await Product.find().select('name variants imageUrl category stock isActive');

    const flattenedInventory = [];
    let totalUnits = 0;
    let lowStockCount = 0;
    let outOfStockCount = 0;

    products.forEach((prod) => {
      if (Array.isArray(prod.variants) && prod.variants.length > 0) {
        prod.variants.forEach((v) => {
          const isLow = v.stock > 0 && v.stock <= parsedThreshold;
          const isOut = v.stock <= 0;

          if (isOut) outOfStockCount++;
          else if (isLow) lowStockCount++;
          totalUnits += v.stock;

          flattenedInventory.push({
            variantId: v._id.toString(),
            productId: prod._id.toString(),
            productName: prod.name,
            productImage: (v.images && v.images[0]) || prod.imageUrl || '',
            sku: v.sku,
            color: v.color,
            colorCode: v.colorCode,
            size: v.size,
            stock: v.stock,
            price: Math.round(v.price / 100),
            priceInPaise: v.price,
            isLowStock: isLow,
            isOutOfStock: isOut,
            isProductActive: prod.isActive,
          });
        });
      }
    });

    // Apply filtering
    let filtered = flattenedInventory;
    if (search) {
      const q = search.toLowerCase().trim();
      filtered = filtered.filter(
        (item) =>
          item.productName.toLowerCase().includes(q) ||
          item.sku.toLowerCase().includes(q) ||
          item.color.toLowerCase().includes(q) ||
          item.size.toLowerCase().includes(q)
      );
    }

    if (status === 'low') {
      filtered = filtered.filter((i) => i.isLowStock);
    } else if (status === 'out_of_stock') {
      filtered = filtered.filter((i) => i.isOutOfStock);
    } else if (status === 'in_stock') {
      filtered = filtered.filter((i) => !i.isOutOfStock);
    }

    res.status(200).json({
      success: true,
      stats: {
        totalSkus: flattenedInventory.length,
        totalUnits,
        lowStockCount,
        outOfStockCount,
        threshold: parsedThreshold,
      },
      count: filtered.length,
      inventory: filtered,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update variant stock level
 * @route   PATCH /api/admin/inventory/:variantId
 * @access  Private (Admin)
 */
exports.updateInventoryStock = async (req, res, next) => {
  try {
    const { variantId } = req.params;
    const { stock } = req.body;

    const parsedStock = parseInt(stock, 10);
    if (isNaN(parsedStock) || parsedStock < 0) {
      return res.status(400).json({
        success: false,
        message: 'Stock level must be a non-negative integer (0 or greater)',
      });
    }

    // Find product containing this variant
    const product = await Product.findOne({ 'variants._id': variantId });
    if (!product) {
      return res.status(404).json({ success: false, message: 'Variant not found' });
    }

    const variant = product.variants.id(variantId);
    if (!variant) {
      return res.status(404).json({ success: false, message: 'Variant not found in product' });
    }

    variant.stock = parsedStock;
    // Synchronize product aggregate stock
    product.stock = product.variants.reduce((sum, v) => sum + (v.stock || 0), 0);
    await product.save();

    res.status(200).json({
      success: true,
      message: `Stock for SKU ${variant.sku} updated to ${parsedStock}`,
      variant: {
        variantId: variant._id,
        sku: variant.sku,
        stock: variant.stock,
      },
      productStock: product.stock,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all orders for admin
 * @route   GET /api/admin/orders
 * @access  Private (Admin)
 */
exports.getOrders = async (req, res, next) => {
  try {
    const { search, orderStatus, paymentStatus, page = 1, limit = 20 } = req.query;

    const query = {};

    if (search) {
      query.orderNumber = { $regex: search.trim(), $options: 'i' };
    }

    if (orderStatus && orderStatus !== 'all') {
      query.orderStatus = orderStatus.toLowerCase();
    }

    if (paymentStatus && paymentStatus !== 'all') {
      query.paymentStatus = paymentStatus.toLowerCase();
    }

    const currentPage = Math.max(1, parseInt(page, 10));
    const itemsPerPage = Math.max(1, Math.min(100, parseInt(limit, 10)));
    const skip = (currentPage - 1) * itemsPerPage;

    const [total, orders] = await Promise.all([
      Order.countDocuments(query),
      Order.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(itemsPerPage)
        .populate('user', 'fullName email')
        .lean(),
    ]);

    const formattedOrders = orders.map((o) => ({
      ...o,
      totalAmountInRupees: Math.round(o.totalAmount / 100),
      subtotalInRupees: Math.round(o.subtotal / 100),
      deliveryFeeInRupees: Math.round(o.deliveryFee / 100),
    }));

    res.status(200).json({
      success: true,
      count: formattedOrders.length,
      total,
      page: currentPage,
      totalPages: Math.ceil(total / itemsPerPage),
      orders: formattedOrders,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update order fulfillment status
 * @route   PATCH /api/admin/orders/:id/status
 * @access  Private (Admin)
 */
exports.updateOrderStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid order identifier' });
    }

    const VALID_STATUSES = ['placed', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];
    if (!status || !VALID_STATUSES.includes(status.toLowerCase())) {
      return res.status(400).json({
        success: false,
        message: `Status must be one of: ${VALID_STATUSES.join(', ')}`,
      });
    }

    const order = await Order.findById(id);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    const newStatus = status.toLowerCase();

    // If cancelling, restore inventory if payment was already verified
    if (newStatus === 'cancelled' && order.orderStatus !== 'cancelled') {
      if (order.paymentStatus === 'paid') {
        for (const item of order.items) {
          const product = await Product.findById(item.product);
          if (product) {
            if (Array.isArray(product.variants) && product.variants.length > 0) {
              const variant = product.variants.find((v) => v.sku === item.sku);
              if (variant) {
                variant.stock += item.quantity;
              }
            }
            product.stock = (product.stock || 0) + item.quantity;
            await product.save();
          }
        }
        order.paymentStatus = 'refunded';
      }
      order.cancelledAt = new Date();
      order.cancellationReason = req.body.reason || 'Cancelled by Atelier Administrator';
    }

    order.orderStatus = newStatus;
    await order.save();

    res.status(200).json({
      success: true,
      message: `Order ${order.orderNumber} status updated to ${newStatus}`,
      order,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get customer directory with order metrics
 * @route   GET /api/admin/customers
 * @access  Private (Admin)
 */
exports.getCustomers = async (req, res, next) => {
  try {
    const { search } = req.query;

    const query = { role: 'customer' };
    if (search) {
      query.$or = [
        { fullName: { $regex: search.trim(), $options: 'i' } },
        { email: { $regex: search.trim(), $options: 'i' } },
      ];
    }

    // Never select passwordHash or sensitive tokens
    const customers = await User.find(query)
      .select('fullName email profileImage createdAt addresses')
      .sort({ createdAt: -1 })
      .lean();

    // Aggregate lifetime orders and verified spending per customer
    const userIds = customers.map((c) => c._id);
    const orderAgg = await Order.aggregate([
      { $match: { user: { $in: userIds }, paymentStatus: 'paid' } },
      {
        $group: {
          _id: '$user',
          orderCount: { $sum: 1 },
          totalSpentPaise: { $sum: '$totalAmount' },
        },
      },
    ]);

    const orderStatsMap = new Map();
    orderAgg.forEach((stat) => {
      orderStatsMap.set(stat._id.toString(), {
        ordersCount: stat.orderCount,
        totalSpentRupees: Math.round(stat.totalSpentPaise / 100),
      });
    });

    const enrichedCustomers = customers.map((cust) => {
      const stats = orderStatsMap.get(cust._id.toString()) || { ordersCount: 0, totalSpentRupees: 0 };
      const defaultAddress = cust.addresses?.find((a) => a.isDefault) || cust.addresses?.[0];

      return {
        _id: cust._id,
        id: cust._id.toString(),
        fullName: cust.fullName,
        email: cust.email,
        profileImage: cust.profileImage,
        createdAt: cust.createdAt,
        phoneNumber: defaultAddress?.phoneNumber || 'N/A',
        city: defaultAddress?.city || 'N/A',
        totalOrders: stats.ordersCount,
        lifetimeSpend: stats.totalSpentRupees,
      };
    });

    res.status(200).json({
      success: true,
      count: enrichedCustomers.length,
      customers: enrichedCustomers,
    });
  } catch (error) {
    next(error);
  }
};
