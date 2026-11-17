const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '..', '.env') });
dotenv.config();

const mongoose = require('mongoose');
const connectDB = require('../src/config/db');
const Product = require('../src/models/Product');
const { seedProducts } = require('../scripts/seedProducts');
const app = require('../src/app');

// Supertest-free minimal HTTP request helper using node http / superagent style or direct app handling
const http = require('http');

let server;
let baseUrl;

function makeRequest(method, endpoint, queryParams = {}) {
  return new Promise((resolve, reject) => {
    const url = new URL(baseUrl + endpoint);
    Object.keys(queryParams).forEach((k) => {
      if (queryParams[k] !== undefined && queryParams[k] !== null) {
        url.searchParams.append(k, queryParams[k]);
      }
    });

    const options = {
      method,
      headers: {
        'Content-Type': 'application/json',
      },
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
    req.end();
  });
}

async function runProductCatalogTests() {
  console.log('--- REWEAR AI PRODUCT CATALOG & DISCOVERY TESTS ---');

  try {
    await connectDB();
    await seedProducts();

    // Start ephemeral test server
    await new Promise((resolve) => {
      server = app.listen(0, () => {
        const port = server.address().port;
        baseUrl = `http://127.0.0.1:${port}`;
        console.log(`[Test Server] Running on ${baseUrl}`);
        resolve();
      });
    });

    // [Test 1] Product listing
    console.log('\n[Test 1] Product listing: GET /api/products');
    const res1 = await makeRequest('GET', '/api/products', { limit: 6 });
    if (res1.status !== 200 || !res1.body.success || !Array.isArray(res1.body.products)) {
      throw new Error(`Test 1 Failed: Status ${res1.status}`);
    }
    console.log(`Status: ${res1.status} Count: ${res1.body.products.length} Total: ${res1.body.total}`);
    if (res1.body.products.length !== 6) throw new Error('Test 1 Failed: limit not respected');
    console.log('✓ Product listing passed');

    // [Test 2] Product details retrieval by ID and by Slug
    console.log('\n[Test 2] Product details retrieval: GET /api/products/:id');
    const sampleProduct = res1.body.products[0];
    const res2Id = await makeRequest('GET', `/api/products/${sampleProduct.id}`);
    if (res2Id.status !== 200 || res2Id.body.product.name !== sampleProduct.name) {
      throw new Error('Test 2 Failed: ID lookup');
    }
    const res2Slug = await makeRequest('GET', `/api/products/${sampleProduct.slug}`);
    if (res2Slug.status !== 200 || res2Slug.body.product.name !== sampleProduct.name) {
      throw new Error('Test 2 Failed: Slug lookup');
    }
    console.log(`Status: 200 Retrieved: "${res2Slug.body.product.name}" Price: ₹${res2Slug.body.product.price}`);
    console.log('✓ ID and Slug retrieval verified');

    // [Test 3] Category navigation & dynamic counts
    console.log('\n[Test 3] Dynamic category tree: GET /api/products/categories');
    const res3 = await makeRequest('GET', '/api/products/categories');
    if (res3.status !== 200 || !Array.isArray(res3.body.categories)) {
      throw new Error('Test 3 Failed: Category retrieval');
    }
    const womenCat = res3.body.categories.find((c) => c.id === 'women');
    const allCat = res3.body.categories.find((c) => c.id === 'all');
    console.log(`Status: 200 Total Active: ${allCat.count} Women Count: ${womenCat.count}`);
    if (allCat.count < 10) throw new Error('Test 3 Failed: invalid active count');
    console.log('✓ Dynamic authoritative category tree passed');

    // [Test 4] Search with term
    console.log('\n[Test 4] Search query: GET /api/products/search?q=Blazer');
    const res4 = await makeRequest('GET', '/api/products/search', { q: 'Blazer' });
    if (res4.status !== 200 || res4.body.products.length < 1) {
      throw new Error('Test 4 Failed: search query returned 0 products');
    }
    console.log(`Status: 200 Matches: ${res4.body.products.length} First: "${res4.body.products[0].name}"`);
    console.log('✓ Product search passed');

    // [Test 5] Search with no results
    console.log('\n[Test 5] Search with no results: GET /api/products/search?q=xyznonexistentquery999');
    const res5 = await makeRequest('GET', '/api/products/search', { q: 'xyznonexistentquery999' });
    if (res5.status !== 200 || res5.body.count !== 0 || res5.body.products.length !== 0) {
      throw new Error('Test 5 Failed: Expected 0 results');
    }
    console.log(`Status: 200 Count: 0 (Graceful empty state)`);
    console.log('✓ Empty search results verified');

    // [Test 6] Price filtering
    console.log('\n[Test 6] Price range filtering: GET /api/products?minPrice=5000&maxPrice=10000');
    const res6 = await makeRequest('GET', '/api/products', { minPrice: 5000, maxPrice: 10000 });
    if (res6.status !== 200 || res6.body.products.length === 0) {
      throw new Error('Test 6 Failed: Price filter');
    }
    const allWithinPrice = res6.body.products.every((p) => p.price >= 5000 && p.price <= 10000);
    if (!allWithinPrice) throw new Error('Test 6 Failed: Product outside price range returned');
    console.log(`Status: 200 Found ${res6.body.products.length} products between ₹5,000 and ₹10,000`);
    console.log('✓ Price range filtering verified');

    // [Test 7] Size filtering
    console.log('\n[Test 7] Size filtering: GET /api/products?size=XL');
    const res7 = await makeRequest('GET', '/api/products', { size: 'XL' });
    if (res7.status !== 200 || res7.body.products.length === 0) {
      throw new Error('Test 7 Failed: Size filter');
    }
    const allHaveSize = res7.body.products.every((p) => p.sizes.includes('XL'));
    if (!allHaveSize) throw new Error('Test 7 Failed: Product without size XL returned');
    console.log(`Status: 200 Found ${res7.body.products.length} items available in size XL`);
    console.log('✓ Size filtering verified');

    // [Test 8] Color filtering
    console.log('\n[Test 8] Color filtering: GET /api/products?color=Black');
    const res8 = await makeRequest('GET', '/api/products', { color: 'Black' });
    if (res8.status !== 200 || res8.body.products.length === 0) {
      throw new Error('Test 8 Failed: Color filter');
    }
    console.log(`Status: 200 Found ${res8.body.products.length} pieces with Black color variant`);
    console.log('✓ Color filtering verified');

    // [Test 9] Sorting
    console.log('\n[Test 9] Sorting: GET /api/products?sort=price_asc and sort=price_desc');
    const res9Asc = await makeRequest('GET', '/api/products', { sort: 'price_asc', limit: 8 });
    const res9Desc = await makeRequest('GET', '/api/products', { sort: 'price_desc', limit: 8 });
    if (res9Asc.status !== 200 || res9Desc.status !== 200) {
      throw new Error('Test 9 Failed: Sorting');
    }
    const pricesAsc = res9Asc.body.products.map((p) => p.price);
    const pricesDesc = res9Desc.body.products.map((p) => p.price);
    console.log(`Price Ascending sample: ${pricesAsc.slice(0, 4).join(', ')}`);
    console.log(`Price Descending sample: ${pricesDesc.slice(0, 4).join(', ')}`);
    if (pricesAsc[0] > pricesAsc[pricesAsc.length - 1] || pricesDesc[0] < pricesDesc[pricesDesc.length - 1]) {
      throw new Error('Test 9 Failed: Order incorrect');
    }
    console.log('✓ Sorting verified');

    // [Test 10] Pagination
    console.log('\n[Test 10] Pagination: GET /api/products?page=1&limit=4 vs page=2&limit=4');
    const res10P1 = await makeRequest('GET', '/api/products', { page: 1, limit: 4 });
    const res10P2 = await makeRequest('GET', '/api/products', { page: 2, limit: 4 });
    if (res10P1.status !== 200 || res10P2.status !== 200) {
      throw new Error('Test 10 Failed: Pagination');
    }
    if (res10P1.body.products[0].id === res10P2.body.products[0].id) {
      throw new Error('Test 10 Failed: Page 1 and Page 2 returned same first item');
    }
    console.log(`P1 Count: ${res10P1.body.products.length} P2 Count: ${res10P2.body.products.length} Total: ${res10P1.body.total}`);
    console.log('✓ Pagination verified');

    // [Test 11] Out-of-stock filtering
    console.log('\n[Test 11] Out-of-stock filtering: GET /api/products?inStock=true');
    const res11 = await makeRequest('GET', '/api/products', { inStock: 'true' });
    if (res11.status !== 200) throw new Error('Test 11 Failed');
    const allHaveStock = res11.body.products.every((p) => p.stock > 0);
    if (!allHaveStock) throw new Error('Test 11 Failed: Found item with stock <= 0');
    console.log(`Status: 200 Verified all ${res11.body.products.length} in-stock pieces have positive inventory`);
    console.log('✓ Out-of-stock filtering passed');

    // [Test 12] API error handling & non-existent ID
    console.log('\n[Test 12] API error handling: GET /api/products/nonexistent-slug-xyz');
    const res12 = await makeRequest('GET', '/api/products/nonexistent-slug-xyz');
    if (res12.status !== 404 || res12.body.success !== false) {
      throw new Error('Test 12 Failed: Expected 404');
    }
    console.log(`Status: 404 Message: "${res12.body.message}"`);
    console.log('✓ Error handling correctly returns 404 for missing products');

    console.log('\n=============================================');
    console.log('ALL 12 PRODUCT CATALOG & DISCOVERY TESTS PASSED!');
    console.log('=============================================');

    await new Promise((resolve) => server.close(resolve));
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Test execution failed:', error);
    if (server) server.close();
    if (mongoose.connection) await mongoose.connection.close();
    process.exit(1);
  }
}

runProductCatalogTests();
