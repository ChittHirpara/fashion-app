const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '..', '.env') });
dotenv.config();

const http = require('http');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');

const connectDB = require('../src/config/db');
const User = require('../src/models/User');
const Product = require('../src/models/Product');
const Wishlist = require('../src/models/Wishlist');
const Cart = require('../src/models/Cart');
const { seedProducts } = require('../scripts/seedProducts');
const app = require('../src/app');

let server;
let baseUrl;
let user1Token;
let user1Id;
let user2Token;
let user2Id;
let activeProduct1;
let activeProduct2;
let outOfStockProduct;

function makeRequest(method, endpoint, body = null, token = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(baseUrl + endpoint);
    const headers = {
      'Content-Type': 'application/json',
    };
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const options = {
      method,
      headers,
    };

    const req = http.request(url, options, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          resolve({ status: res.statusCode, body: parsed });
        } catch (e) {
          resolve({ status: res.statusCode, text: data });
        }
      });
    });

    req.on('error', reject);
    if (body) {
      req.write(JSON.stringify(body));
    }
    req.end();
  });
}

async function runWishlistAndCartTests() {
  console.log('--- REWEAR AI WISHLIST & SHOPPING CART INTEGRATION TESTS (PHASE 14) ---');

  let passed = 0;
  let failed = 0;

  function assert(condition, message) {
    if (condition) {
      console.log(`  ✓ ${message}`);
      passed++;
    } else {
      console.error(`  ✗ FAIL: ${message}`);
      failed++;
    }
  }

  try {
    await connectDB();
    await seedProducts();

    // Create 2 test users to verify multi-user isolation
    await User.deleteMany({ email: { $in: ['wishlist1@rewear.ai', 'wishlist2@rewear.ai'] } });
    await Wishlist.deleteMany({});
    await Cart.deleteMany({});

    const user1 = await User.create({
      fullName: 'Sienna Miller',
      email: 'wishlist1@rewear.ai',
      passwordHash: 'dummy_hash_for_testing_1',
    });
    user1Id = user1._id.toString();
    user1Token = jwt.sign({ id: user1._id }, process.env.JWT_SECRET || 'testsecret', {
      expiresIn: '7d',
    });

    const user2 = await User.create({
      fullName: 'Lucas Dupont',
      email: 'wishlist2@rewear.ai',
      passwordHash: 'dummy_hash_for_testing_2',
    });
    user2Id = user2._id.toString();
    user2Token = jwt.sign({ id: user2._id }, process.env.JWT_SECRET || 'testsecret', {
      expiresIn: '7d',
    });

    // Find test products
    const products = await Product.find({ isActive: true });
    activeProduct1 = products.find((p) => p.stock > 0 && p.variants.length > 0);
    activeProduct2 = products.find(
      (p) => p._id.toString() !== activeProduct1._id.toString() && p.stock > 0
    );
    outOfStockProduct = products.find((p) => p.stock === 0) || products[0];

    // Start ephemeral server
    await new Promise((resolve) => {
      server = app.listen(0, '127.0.0.1', () => {
        const port = server.address().port;
        baseUrl = `http://127.0.0.1:${port}`;
        resolve();
      });
    });

    console.log('\n[Test 1] GET /api/wishlist on empty wishlist returns 200 with count 0');
    const emptyWishRes = await makeRequest('GET', '/api/wishlist', null, user1Token);
    assert(emptyWishRes.status === 200, 'Status is 200');
    assert(emptyWishRes.body.count === 0, 'Wishlist count is 0');
    assert(Array.isArray(emptyWishRes.body.items) && emptyWishRes.body.items.length === 0, 'Items is empty array');

    console.log('\n[Test 2] POST /api/wishlist/:productId adds product to user wishlist');
    const addWishRes = await makeRequest('POST', `/api/wishlist/${activeProduct1._id}`, null, user1Token);
    assert(addWishRes.status === 201, 'Status is 201 Created');
    assert(addWishRes.body.success === true, 'Success is true');
    assert(addWishRes.body.count === 1, 'Wishlist count is 1');
    assert(addWishRes.body.items[0].product.name === activeProduct1.name, 'Product name populated properly');

    console.log('\n[Test 3] POST /api/wishlist/:productId prevents duplicate wishlist items');
    const dupWishRes = await makeRequest('POST', `/api/wishlist/${activeProduct1._id}`, null, user1Token);
    assert(dupWishRes.status === 200, 'Duplicate returns status 200');
    assert(dupWishRes.body.isAdded === false, 'isAdded flag is false');
    assert(dupWishRes.body.count === 1, 'Wishlist count remains 1');

    console.log('\n[Test 4] DELETE /api/wishlist/:productId removes product from wishlist');
    const remWishRes = await makeRequest('DELETE', `/api/wishlist/${activeProduct1._id}`, null, user1Token);
    assert(remWishRes.status === 200, 'Status is 200');
    assert(remWishRes.body.count === 0, 'Wishlist count is 0');

    console.log('\n[Test 5] GET /api/cart on empty bag returns 200 with clean totals');
    const emptyCartRes = await makeRequest('GET', '/api/cart', null, user1Token);
    assert(emptyCartRes.status === 200, 'Status is 200');
    assert(emptyCartRes.body.cart.summary.itemCount === 0, 'Total item count is 0');
    assert(emptyCartRes.body.cart.summary.subtotal === 0, 'Subtotal is 0');
    assert(emptyCartRes.body.cart.summary.total === 0, 'Total is 0');
    assert(emptyCartRes.body.cart.summary.deliveryFee === 0, 'Delivery fee is 0 on empty bag');

    console.log('\n[Test 6] POST /api/cart/items adds selected variant to bag');
    const variant1 = activeProduct1.variants.find((v) => v.stock >= 2) || activeProduct1.variants[0];
    const addCartRes = await makeRequest(
      'POST',
      '/api/cart/items',
      {
        productId: activeProduct1._id.toString(),
        sku: variant1.sku,
        size: variant1.size,
        color: variant1.color,
        quantity: 1,
      },
      user1Token
    );
    assert(addCartRes.status === 201, 'Status is 201 Created');
    assert(addCartRes.body.cart.items.length === 1, 'Cart items length is 1');
    assert(addCartRes.body.cart.items[0].sku === variant1.sku, 'Variant SKU matches');
    assert(addCartRes.body.cart.items[0].quantity === 1, 'Quantity is 1');
    assert(addCartRes.body.cart.summary.subtotal > 0, 'Subtotal is calculated');

    console.log('\n[Test 7] POST /api/cart/items updates quantity instead of creating duplicate line');
    const dupCartRes = await makeRequest(
      'POST',
      '/api/cart/items',
      {
        productId: activeProduct1._id.toString(),
        sku: variant1.sku,
        size: variant1.size,
        color: variant1.color,
        quantity: 1,
      },
      user1Token
    );
    assert(dupCartRes.status === 201, 'Status is 201');
    assert(dupCartRes.body.cart.items.length === 1, 'Cart still has exactly 1 row (no duplicate)');
    assert(dupCartRes.body.cart.items[0].quantity === 2, 'Quantity was incremented to 2');

    console.log('\n[Test 8] PATCH /api/cart/items/:itemId updates item quantity');
    const itemId = dupCartRes.body.cart.items[0]._id;
    const patchRes = await makeRequest(
      'PATCH',
      `/api/cart/items/${itemId}`,
      { quantity: 1 },
      user1Token
    );
    assert(patchRes.status === 200, 'Status is 200');
    assert(patchRes.body.cart.items[0].quantity === 1, 'Quantity updated to 1');

    console.log('\n[Test 9] POST /api/cart/items prevents quantity exceeding stock');
    const excessiveRes = await makeRequest(
      'POST',
      '/api/cart/items',
      {
        productId: activeProduct1._id.toString(),
        sku: variant1.sku,
        size: variant1.size,
        color: variant1.color,
        quantity: 99999,
      },
      user1Token
    );
    assert(excessiveRes.status === 400, 'Returns 400 Bad Request');
    assert(excessiveRes.body.message.includes('stock'), 'Error message informs user of stock limit');

    console.log('\n[Test 10] Accurate server price calculation & free delivery threshold');
    // Threshold is ₹3,000. If subtotal >= ₹3,000, deliveryFee is ₹0; if < ₹3,000, deliveryFee is ₹490.
    const cartSummary = patchRes.body.cart.summary;
    const expectedDelivery = cartSummary.subtotal >= 3000 ? 0 : 490;
    assert(cartSummary.deliveryFee === expectedDelivery, `Delivery fee ₹${cartSummary.deliveryFee} correctly calculated`);
    assert(cartSummary.total === cartSummary.subtotal + expectedDelivery, 'Total equals subtotal + delivery');
    assert(cartSummary.subtotalInPaise === cartSummary.subtotal * 100, 'Paise representation is integer accurate');

    console.log('\n[Test 11] User Cart & Wishlist Isolation (User 2 cannot see User 1 items)');
    const user2CartRes = await makeRequest('GET', '/api/cart', null, user2Token);
    assert(user2CartRes.status === 200, 'User 2 cart request succeeds');
    assert(user2CartRes.body.cart.items.length === 0, 'User 2 bag is completely isolated and empty');

    const user2WishRes = await makeRequest('GET', '/api/wishlist', null, user2Token);
    assert(user2WishRes.status === 200, 'User 2 wishlist request succeeds');
    assert(user2WishRes.body.count === 0, 'User 2 wishlist is empty');

    console.log('\n[Test 12] Move cart item to wishlist workflow');
    // Step a: Add item to wishlist
    const moveWishRes = await makeRequest('POST', `/api/wishlist/${activeProduct1._id}`, null, user1Token);
    assert(moveWishRes.status === 201, 'Moved product saved to wishlist');
    // Step b: Delete item from cart
    const moveDelRes = await makeRequest('DELETE', `/api/cart/items/${itemId}`, null, user1Token);
    assert(moveDelRes.status === 200, 'Removed item from shopping bag');
    assert(moveDelRes.body.cart.items.length === 0, 'Shopping bag is now empty');

    console.log('\n[Test 13] POST /api/cart/merge merges guest items on login');
    const mergeRes = await makeRequest(
      'POST',
      '/api/cart/merge',
      {
        items: [
          {
            productId: activeProduct2._id.toString(),
            size: activeProduct2.sizes[0],
            color: activeProduct2.colors[0]?.name,
            quantity: 2,
          },
        ],
      },
      user1Token
    );
    assert(mergeRes.status === 200, 'Merge status is 200');
    assert(mergeRes.body.cart.items.length === 1, 'Cart now contains merged guest item');
    assert(mergeRes.body.cart.items[0].product.name === activeProduct2.name, 'Merged product matches');

    console.log('\n[Test 14] DELETE /api/cart clears entire bag');
    const clearRes = await makeRequest('DELETE', '/api/cart', null, user1Token);
    assert(clearRes.status === 200, 'Status is 200');
    assert(clearRes.body.cart.items.length === 0, 'Cart is cleared');
    assert(clearRes.body.cart.summary.itemCount === 0, 'Item count is 0');

    console.log('\n[Test 15] Invalid IDs return structured 400/404 errors');
    const invalidIdRes = await makeRequest('POST', '/api/cart/items', { productId: 'invalid-id' }, user1Token);
    assert(invalidIdRes.status === 400, 'Invalid productId returns 400');

    const nonExistentId = new mongoose.Types.ObjectId().toString();
    const notFoundRes = await makeRequest('POST', `/api/wishlist/${nonExistentId}`, null, user1Token);
    assert(notFoundRes.status === 404, 'Non-existent product returns 404');

    console.log(`\n========================================`);
    console.log(`PHASE 14 TESTS: ${passed} PASSED, ${failed} FAILED`);
    console.log(`========================================\n`);

    if (failed > 0) {
      process.exit(1);
    }
  } catch (err) {
    console.error('Test execution exception:', err);
    process.exit(1);
  } finally {
    if (server) {
      server.close();
    }
    await mongoose.connection.close();
  }
}

runWishlistAndCartTests();
