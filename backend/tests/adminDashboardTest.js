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
const Order = require('../src/models/Order');
const { seedProducts } = require('../scripts/seedProducts');
const app = require('../src/app');

let server;
let baseUrl;
let adminToken;
let adminId;
let customerToken;
let customerId;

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
      req.write(typeof body === 'string' ? body : JSON.stringify(body));
    }
    req.end();
  });
}

async function runAdminDashboardTests() {
  console.log('--- REWEAR AI ADMIN DASHBOARD & INVENTORY TEST SUITE (PHASE 16) ---');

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

    await User.deleteMany({ email: { $in: ['admin_test@rewear.ai', 'customer_test@rewear.ai'] } });

    // 1. Create Admin User
    const admin = await User.create({
      fullName: 'Atelier Administrator',
      email: 'admin_test@rewear.ai',
      passwordHash: 'dummy_admin_hash',
      role: 'admin',
    });
    adminId = admin._id.toString();
    adminToken = jwt.sign({ id: admin._id }, process.env.JWT_SECRET || 'testsecret', {
      expiresIn: '7d',
    });

    // 2. Create Regular Customer User
    const customer = await User.create({
      fullName: 'Regular Customer',
      email: 'customer_test@rewear.ai',
      passwordHash: 'dummy_customer_hash',
      role: 'customer',
    });
    customerId = customer._id.toString();
    customerToken = jwt.sign({ id: customer._id }, process.env.JWT_SECRET || 'testsecret', {
      expiresIn: '7d',
    });

    // Start ephemeral test server
    await new Promise((resolve) => {
      server = app.listen(0, '127.0.0.1', () => {
        const port = server.address().port;
        baseUrl = `http://127.0.0.1:${port}`;
        resolve();
      });
    });

    console.log('\n[Test 1] Customer access to admin routes is blocked with 403 Forbidden');
    const custRes = await makeRequest('GET', '/api/admin/dashboard', null, customerToken);
    assert(custRes.status === 403, 'Customer gets 403 Forbidden');
    assert(custRes.body.message.includes('administrator'), 'Informative authorization error message');

    console.log('\n[Test 2] Unauthenticated access to admin routes returns 401');
    const unauthRes = await makeRequest('GET', '/api/admin/dashboard', null, null);
    assert(unauthRes.status === 401, 'Unauthenticated request returns 401');

    console.log('\n[Test 3] Admin can access dashboard (200 OK)');
    const adminRes = await makeRequest('GET', '/api/admin/dashboard', null, adminToken);
    assert(adminRes.status === 200, 'Admin gets 200 OK');
    assert(adminRes.body.stats.totalProducts >= 16, 'Reports products count');
    assert(typeof adminRes.body.stats.verifiedRevenue === 'number', 'Verified revenue KPI present');

    console.log('\n[Test 4] Privilege escalation prevention on signup');
    const signupRes = await makeRequest('POST', '/api/auth/register', {
      fullName: 'Hacker User',
      email: `hacker_${Date.now()}@rewear.ai`,
      password: 'password123',
      role: 'admin', // Attempt escalation
    });
    assert(signupRes.status === 201, 'Signup returns 201');
    assert(signupRes.body.user.role === 'customer', 'Role strictly set to customer despite injection');

    console.log('\n[Test 5] Privilege escalation prevention on profile update');
    const updateRes = await makeRequest(
      'PUT',
      '/api/users/profile',
      {
        fullName: 'Sneaky Customer',
        role: 'admin', // Attempt escalation
      },
      customerToken
    );
    assert(updateRes.status === 200, 'Update profile returns 200');
    const custAfter = await User.findById(customerId);
    assert(custAfter.role === 'customer', 'Role remains customer (cannot be updated via profile)');

    console.log('\n[Test 6] Admin can create a new product (POST /api/admin/products)');
    const createProdRes = await makeRequest(
      'POST',
      '/api/admin/products',
      {
        name: 'Structured Gabardine Trench Coat',
        description: 'Double-breasted trench in heavy organic cotton water-repellent gabardine with horn buttons.',
        price: 18990, // in rupees
        category: 'clothing',
        subcategory: 'jackets',
        gender: 'unisex',
        collectionName: 'Quiet Luxury',
        colors: [
          { name: 'Khaki', hex: '#C3B091' },
          { name: 'Noir', hex: '#111111' },
        ],
        sizes: ['S', 'M', 'L'],
        material: '100% Water-Repellent Organic Cotton Gabardine',
        careInstructions: 'Specialist dry clean only.',
      },
      adminToken
    );
    assert(createProdRes.status === 201, 'Created product with status 201');
    assert(createProdRes.body.product.variants.length === 6, 'Generated 6 variants (2 colors x 3 sizes)');
    assert(createProdRes.body.product.stock === 72, 'Aggregate stock equals sum of variants (6 x 12 = 72)');
    const createdProduct = createProdRes.body.product;

    console.log('\n[Test 7] Admin can edit product details (PATCH /api/admin/products/:id)');
    const editProdRes = await makeRequest(
      'PATCH',
      `/api/admin/products/${createdProduct._id}`,
      {
        subtitle: 'Atelier Iconic Trench Coat',
        isFeatured: true,
      },
      adminToken
    );
    assert(editProdRes.status === 200, 'Edited product with status 200');
    assert(editProdRes.body.product.subtitle === 'Atelier Iconic Trench Coat', 'Subtitle updated');
    assert(editProdRes.body.product.isFeatured === true, 'isFeatured updated to true');

    console.log('\n[Test 8] Admin can query Inventory list (GET /api/admin/inventory)');
    const invRes = await makeRequest('GET', '/api/admin/inventory?threshold=5', null, adminToken);
    assert(invRes.status === 200, 'Inventory list returns 200');
    assert(invRes.body.stats.totalSkus > 0, 'SKU count reported');
    assert(Array.isArray(invRes.body.inventory), 'Inventory is array of variants');
    const firstVariant = invRes.body.inventory[0];
    assert(!!firstVariant.sku, 'Variant has SKU');
    assert(typeof firstVariant.stock === 'number', 'Variant has stock number');

    console.log('\n[Test 9] Admin can update variant stock (PATCH /api/admin/inventory/:variantId)');
    const targetVariantId = createdProduct.variants[0]._id;
    const updateStockRes = await makeRequest(
      'PATCH',
      `/api/admin/inventory/${targetVariantId}`,
      { stock: 25 },
      adminToken
    );
    assert(updateStockRes.status === 200, 'Status is 200');
    assert(updateStockRes.body.variant.stock === 25, 'Variant stock updated to 25');

    // Verify product aggregate stock reflects variant update
    const productAfterStockUpdate = await Product.findById(createdProduct._id);
    assert(productAfterStockUpdate.stock === 72 - 12 + 25, 'Product total stock synchronized correctly');

    console.log('\n[Test 10] Negative stock update rejected with 400 Bad Request');
    const negStockRes = await makeRequest(
      'PATCH',
      `/api/admin/inventory/${targetVariantId}`,
      { stock: -5 },
      adminToken
    );
    assert(negStockRes.status === 400, 'Negative stock rejected with 400');

    console.log('\n[Test 11] Admin can view and filter all orders (GET /api/admin/orders)');
    const ordersRes = await makeRequest('GET', '/api/admin/orders', null, adminToken);
    assert(ordersRes.status === 200, 'Orders list returns 200');
    assert(Array.isArray(ordersRes.body.orders), 'Returns orders array');

    console.log('\n[Test 12] Admin can update order fulfillment status (PATCH /api/admin/orders/:id/status)');
    // Create test order
    const testOrder = await Order.create({
      user: customerId,
      orderNumber: `RW-TEST-${Date.now()}`,
      items: [
        {
          product: createdProduct._id,
          productName: createdProduct.name,
          sku: createdProduct.variants[0].sku,
          size: 'M',
          color: 'Noir',
          quantity: 1,
          unitPrice: 1899000,
          totalPrice: 1899000,
        },
      ],
      shippingAddress: {
        fullName: 'Devon Customer',
        phoneNumber: '9876543210',
        addressLine: '12 Atelier Row',
        city: 'Mumbai',
        state: 'Maharashtra',
        postalCode: '400001',
      },
      subtotal: 1899000,
      deliveryFee: 0,
      totalAmount: 1899000,
      paymentStatus: 'paid',
      orderStatus: 'confirmed',
    });

    const updateStatusRes = await makeRequest(
      'PATCH',
      `/api/admin/orders/${testOrder._id}/status`,
      { status: 'shipped' },
      adminToken
    );
    assert(updateStatusRes.status === 200, 'Update status returns 200');
    assert(updateStatusRes.body.order.orderStatus === 'shipped', 'Order status progressed to shipped');

    console.log('\n[Test 13] Admin can view customer directory without leaking sensitive fields');
    const customersRes = await makeRequest('GET', '/api/admin/customers', null, adminToken);
    assert(customersRes.status === 200, 'Customers list returns 200');
    assert(customersRes.body.count > 0, 'Customers returned');
    const firstCust = customersRes.body.customers[0];
    assert(!!firstCust.email, 'Customer email is present');
    assert(firstCust.passwordHash === undefined, 'passwordHash is NOT exposed');
    assert(firstCust.resetPasswordToken === undefined, 'resetPasswordToken is NOT exposed');

    console.log('\n[Test 14] Admin can soft-deactivate product (DELETE /api/admin/products/:id)');
    const deleteRes = await makeRequest('DELETE', `/api/admin/products/${createdProduct._id}`, null, adminToken);
    assert(deleteRes.status === 200, 'Deactivate product returns 200');
    const deactivatedProd = await Product.findById(createdProduct._id);
    assert(deactivatedProd.isActive === false, 'Product marked as isActive: false');

    console.log(`\n========================================`);
    console.log(`PHASE 16 TESTS: ${passed} PASSED, ${failed} FAILED`);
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

runAdminDashboardTests();
