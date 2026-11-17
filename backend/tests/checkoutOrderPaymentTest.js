const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '..', '.env') });
dotenv.config();

const http = require('http');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');

const connectDB = require('../src/config/db');
const User = require('../src/models/User');
const Product = require('../src/models/Product');
const Cart = require('../src/models/Cart');
const Order = require('../src/models/Order');
const { seedProducts } = require('../scripts/seedProducts');
const app = require('../src/app');

let server;
let baseUrl;
let user1Token;
let user1Id;
let user2Token;
let user2Id;
let testProduct;
let testVariant;
let initialStock;

function makeRequest(method, endpoint, body = null, token = null, headers = {}) {
  return new Promise((resolve, reject) => {
    const url = new URL(baseUrl + endpoint);
    const reqHeaders = {
      'Content-Type': 'application/json',
      ...headers,
    };
    if (token) {
      reqHeaders.Authorization = `Bearer ${token}`;
    }

    const options = {
      method,
      headers: reqHeaders,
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
      req.write(typeof body === 'string' ? body : JSON.stringify(body));
    }
    req.end();
  });
}

async function runCheckoutOrderPaymentTests() {
  console.log('--- REWEAR AI CHECKOUT, ORDERS & PAYMENT TEST SUITE (PHASE 15) ---');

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

    await User.deleteMany({ email: { $in: ['checkout1@rewear.ai', 'checkout2@rewear.ai'] } });
    await Order.deleteMany({});
    await Cart.deleteMany({});

    const user1 = await User.create({
      fullName: 'Aria Montgomery',
      email: 'checkout1@rewear.ai',
      passwordHash: 'dummy_hash_for_aria',
    });
    user1Id = user1._id.toString();
    user1Token = jwt.sign({ id: user1._id }, process.env.JWT_SECRET || 'testsecret', {
      expiresIn: '7d',
    });

    const user2 = await User.create({
      fullName: 'Devon Vance',
      email: 'checkout2@rewear.ai',
      passwordHash: 'dummy_hash_for_devon',
    });
    user2Id = user2._id.toString();
    user2Token = jwt.sign({ id: user2._id }, process.env.JWT_SECRET || 'testsecret', {
      expiresIn: '7d',
    });

    const products = await Product.find({ isActive: true });
    testProduct = products.find((p) => p.stock >= 5 && p.variants.length > 0);
    testVariant = testProduct.variants.find((v) => v.stock >= 5) || testProduct.variants[0];
    initialStock = testVariant.stock;

    await new Promise((resolve) => {
      server = app.listen(0, '127.0.0.1', () => {
        const port = server.address().port;
        baseUrl = `http://127.0.0.1:${port}`;
        resolve();
      });
    });

    console.log('\n[Test 1] Address validation: Invalid Indian phone or PIN code rejected');
    const invalidPhoneRes = await makeRequest(
      'POST',
      '/api/users/addresses',
      {
        fullName: 'Aria Montgomery',
        phoneNumber: '12345', // Invalid
        addressLine: '42 Editorial Way',
        city: 'Mumbai',
        state: 'Maharashtra',
        postalCode: '400001',
      },
      user1Token
    );
    assert(invalidPhoneRes.status === 400, 'Invalid phone number returns 400');

    const invalidPinRes = await makeRequest(
      'POST',
      '/api/users/addresses',
      {
        fullName: 'Aria Montgomery',
        phoneNumber: '9876543210',
        addressLine: '42 Editorial Way',
        city: 'Mumbai',
        state: 'Maharashtra',
        postalCode: 'ABC45', // Invalid PIN
      },
      user1Token
    );
    assert(invalidPinRes.status === 400, 'Invalid PIN code returns 400');

    console.log('\n[Test 2] Add valid delivery address and verify auto-default');
    const validAddrRes = await makeRequest(
      'POST',
      '/api/users/addresses',
      {
        fullName: 'Aria Montgomery',
        phoneNumber: '9876543210',
        addressLine: '42 Atelier Boulevard, Suite 5B',
        city: 'Mumbai',
        state: 'Maharashtra',
        postalCode: '400001',
        country: 'India',
        isDefault: true,
      },
      user1Token
    );
    assert(validAddrRes.status === 201, 'Valid address created with status 201');
    assert(validAddrRes.body.address.isDefault === true, 'First address marked as default');
    const savedAddress = validAddrRes.body.address;

    console.log('\n[Test 3] Setup cart for checkout');
    await makeRequest(
      'POST',
      '/api/cart/items',
      {
        productId: testProduct._id.toString(),
        sku: testVariant.sku,
        size: testVariant.size,
        color: testVariant.color,
        quantity: 2,
      },
      user1Token
    );

    console.log('\n[Test 4] Create order from cart');
    const createOrderRes = await makeRequest(
      'POST',
      '/api/orders',
      {
        shippingAddress: savedAddress,
        paymentMethod: 'razorpay',
      },
      user1Token
    );
    assert(createOrderRes.status === 201, 'Order created with status 201');
    assert(createOrderRes.body.order.orderStatus === 'placed', 'Order status is placed');
    assert(createOrderRes.body.order.paymentStatus === 'pending', 'Payment status is pending');
    assert(createOrderRes.body.order.orderNumber.startsWith('RW-'), 'Order number has RW- prefix');
    const createdOrder = createOrderRes.body.order;

    console.log('\n[Test 5] Inventory is NOT reduced before payment verification');
    const productBeforePay = await Product.findById(testProduct._id);
    const variantBeforePay = productBeforePay.variants.find((v) => v.sku === testVariant.sku);
    assert(variantBeforePay.stock === initialStock, `Variant stock remains untouched at ${initialStock}`);

    console.log('\n[Test 6] Out-of-stock validation rejects order creation');
    // Find out of stock product
    const soldOutProduct = products.find((p) => p.stock === 0) || products[0];
    const outOfStockRes = await makeRequest(
      'POST',
      '/api/orders',
      {
        shippingAddress: savedAddress,
        paymentMethod: 'razorpay',
        items: [
          {
            product: soldOutProduct._id.toString(),
            sku: soldOutProduct.variants[0]?.sku || 'SKU-NONE',
            size: 'M',
            color: 'Black',
            quantity: 1,
          },
        ],
      },
      user1Token
    );
    assert(outOfStockRes.status === 400, 'Zero stock rejects order with 400 Bad Request');

    console.log('\n[Test 7] Create Razorpay Payment Order (POST /api/payments/create-order)');
    const rzpOrderRes = await makeRequest(
      'POST',
      '/api/payments/create-order',
      {
        orderId: createdOrder._id,
        paymentMethod: 'razorpay',
      },
      user1Token
    );
    assert(rzpOrderRes.status === 200, 'Status is 200');
    assert(!!rzpOrderRes.body.razorpayOrderId, 'Generated razorpayOrderId exists');
    assert(rzpOrderRes.body.currency === 'INR', 'Currency is INR');
    const razorpayOrderId = rzpOrderRes.body.razorpayOrderId;

    console.log('\n[Test 8] Invalid HMAC SHA-256 signature verification rejected');
    const fakePaymentId = 'pay_test_987654321';
    const fakeSignature = 'invalid_sha256_hash_value_12345';
    const invalidVerifyRes = await makeRequest(
      'POST',
      '/api/payments/verify',
      {
        orderId: createdOrder._id,
        razorpayOrderId,
        razorpayPaymentId: fakePaymentId,
        razorpaySignature: fakeSignature,
        isDemo: false,
      },
      user1Token
    );
    assert(invalidVerifyRes.status === 400, 'Invalid signature rejected with 400');

    console.log('\n[Test 9] Valid HMAC SHA-256 signature verification succeeds');
    const realPaymentId = 'pay_test_verified_123456';
    const secret = process.env.RAZORPAY_KEY_SECRET;
    const validSignature = crypto
      .createHmac('sha256', secret)
      .update(`${razorpayOrderId}|${realPaymentId}`)
      .digest('hex');

    const validVerifyRes = await makeRequest(
      'POST',
      '/api/payments/verify',
      {
        orderId: createdOrder._id,
        razorpayOrderId,
        razorpayPaymentId: realPaymentId,
        razorpaySignature: validSignature,
        isDemo: false,
      },
      user1Token
    );
    assert(validVerifyRes.status === 200, 'Valid verification succeeds with 200');
    assert(validVerifyRes.body.order.paymentStatus === 'paid', 'Order marked as paid');
    assert(validVerifyRes.body.order.orderStatus === 'confirmed', 'Order marked as confirmed');

    console.log('\n[Test 10] Inventory is deducted exactly once on successful payment');
    const productAfterPay = await Product.findById(testProduct._id);
    const variantAfterPay = productAfterPay.variants.find((v) => v.sku === testVariant.sku);
    assert(variantAfterPay.stock === initialStock - 2, `Variant stock correctly decremented from ${initialStock} to ${initialStock - 2}`);

    console.log('\n[Test 11] Cart is cleared after verified payment');
    const cartAfterPay = await Cart.findOne({ user: user1Id });
    assert(cartAfterPay.items.length === 0, 'User shopping bag is now empty');

    console.log('\n[Test 12] Payment Verification Idempotency: duplicate verify call does NOT deduct stock again');
    const dupVerifyRes = await makeRequest(
      'POST',
      '/api/payments/verify',
      {
        orderId: createdOrder._id,
        razorpayOrderId,
        razorpayPaymentId: realPaymentId,
        razorpaySignature: validSignature,
        isDemo: false,
      },
      user1Token
    );
    assert(dupVerifyRes.status === 200, 'Duplicate verify returns 200');
    assert(dupVerifyRes.body.alreadyProcessed === true, 'alreadyProcessed flag is true');

    const productAfterDup = await Product.findById(testProduct._id);
    const variantAfterDup = productAfterDup.variants.find((v) => v.sku === testVariant.sku);
    assert(variantAfterDup.stock === initialStock - 2, `Stock strictly preserved at ${initialStock - 2} (NOT double-deducted)`);

    console.log('\n[Test 13] Cross-User Security: User 2 cannot access or cancel User 1 order');
    const crossAccessRes = await makeRequest('GET', `/api/orders/${createdOrder._id}`, null, user2Token);
    assert(crossAccessRes.status === 403, 'User 2 blocked from viewing User 1 order (403)');

    const crossCancelRes = await makeRequest('POST', `/api/orders/${createdOrder._id}/cancel`, { reason: 'Test' }, user2Token);
    assert(crossCancelRes.status === 403, 'User 2 blocked from cancelling User 1 order (403)');

    console.log('\n[Test 14] Order Cancellation: Cancelling confirmed order restores inventory stock');
    const cancelRes = await makeRequest('POST', `/api/orders/${createdOrder._id}/cancel`, { reason: 'Changed styling preference' }, user1Token);
    assert(cancelRes.status === 200, 'Order cancellation succeeds with 200');
    assert(cancelRes.body.order.orderStatus === 'cancelled', 'Order status is cancelled');

    const productAfterCancel = await Product.findById(testProduct._id);
    const variantAfterCancel = productAfterCancel.variants.find((v) => v.sku === testVariant.sku);
    assert(variantAfterCancel.stock === initialStock, `Variant stock fully restored to ${initialStock}`);

    console.log('\n[Test 15] Demo Payment Flow (Simulated Instant Verification)');
    // Create new order for demo test
    const demoOrderRes = await makeRequest(
      'POST',
      '/api/orders',
      {
        shippingAddress: savedAddress,
        paymentMethod: 'demo',
        items: [
          {
            product: testProduct._id.toString(),
            sku: testVariant.sku,
            size: testVariant.size,
            color: testVariant.color,
            quantity: 1,
          },
        ],
      },
      user1Token
    );
    assert(demoOrderRes.status === 201, 'Demo order created');
    const demoOrderId = demoOrderRes.body.order._id;

    const demoVerifyRes = await makeRequest(
      'POST',
      '/api/payments/verify',
      {
        orderId: demoOrderId,
        isDemo: true,
      },
      user1Token
    );
    assert(demoVerifyRes.status === 200, 'Demo payment verification succeeds with 200');
    assert(demoVerifyRes.body.order.paymentStatus === 'paid', 'Demo order marked as paid');

    console.log(`\n========================================`);
    console.log(`PHASE 15 TESTS: ${passed} PASSED, ${failed} FAILED`);
    console.log(`========================================\n`);

    if (failed > 0) {
      process.exit(1);
    }
  } catch (err) {
    console.error('Test execution error:', err);
    process.exit(1);
  } finally {
    if (server) {
      server.close();
    }
    await mongoose.connection.close();
  }
}

runCheckoutOrderPaymentTests();
