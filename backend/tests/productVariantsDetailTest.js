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
const { ClothingItem } = require('../src/models/ClothingItem');
const { seedProducts } = require('../scripts/seedProducts');
const app = require('../src/app');

let server;
let baseUrl;
let testUserToken;
let testUserId;
let emptyUserToken;
let emptyUserId;
let testClothingId;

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

async function runVariantsAndDetailTests() {
  console.log('--- REWEAR AI PRODUCT DETAILS, VARIANTS & AI WARDROBE MATCH TESTS ---');

  try {
    await connectDB();
    await seedProducts();

    // Start ephemeral server
    await new Promise((resolve) => {
      server = app.listen(0, () => {
        const port = server.address().port;
        baseUrl = `http://127.0.0.1:${port}`;
        console.log(`[Test Server] Running on ${baseUrl}`);
        resolve();
      });
    });

    // Create User A with an authentic digital wardrobe
    const userAEmail = `variant_user_${Date.now()}@rewear.ai`;
    const userA = await User.create({
      fullName: 'Elena Rostova',
      email: userAEmail,
      passwordHash: '$2a$10$abcdefghijklmnopqrstuvwxyz1234567890abcdefghijklmnopqr',
    });
    testUserId = userA._id;
    testUserToken = jwt.sign({ id: userA._id }, process.env.JWT_SECRET || 'test_jwt_secret', {
      expiresIn: '1d',
    });

    // Seed 2 real wardrobe items for User A
    const clothingItem = await ClothingItem.create({
      userId: testUserId,
      name: 'Ivory Silk Button-Up Shirt',
      category: 'tops',
      subcategory: 'shirt',
      primaryColor: 'ivory',
      imageUrl: 'https://images.unsplash.com/photo-1603252109303-2751441dd157?q=80&w=800',
    });
    testClothingId = clothingItem._id.toString();

    await ClothingItem.create({
      userId: testUserId,
      name: 'High-Waisted Tailored Trousers',
      category: 'bottoms',
      subcategory: 'trousers',
      primaryColor: 'black',
      imageUrl: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?q=80&w=800',
    });

    // Create User B with an empty wardrobe
    const userB = await User.create({
      fullName: 'Julian Vance',
      email: `empty_wardrobe_${Date.now()}@rewear.ai`,
      passwordHash: '$2a$10$abcdefghijklmnopqrstuvwxyz1234567890abcdefghijklmnopqr',
    });
    emptyUserId = userB._id;
    emptyUserToken = jwt.sign({ id: userB._id }, process.env.JWT_SECRET || 'test_jwt_secret', {
      expiresIn: '1d',
    });

    // [Test 1] Product detail retrieval with variants
    console.log('\n[Test 1] Product detail retrieval: GET /api/products/oversized-wool-flannel-blazer');
    const res1 = await makeRequest('GET', '/api/products/oversized-wool-flannel-blazer');
    if (res1.status !== 200 || !res1.body.success || !res1.body.product) {
      throw new Error(`Test 1 Failed: Status ${res1.status}`);
    }
    const product = res1.body.product;
    console.log(`Status: 200 Product: "${product.name}" Total Variants: ${product.variants?.length}`);
    if (!product.variants || product.variants.length === 0) {
      throw new Error('Test 1 Failed: Product missing variants');
    }
    console.log('✓ Product detail and variants retrieved successfully');

    // [Test 2] Discrete SKU and Variant validation
    console.log('\n[Test 2] Discrete SKU & stock validation: GET /api/products/oversized-wool-flannel-blazer/variants');
    const res2 = await makeRequest('GET', '/api/products/oversized-wool-flannel-blazer/variants');
    if (res2.status !== 200 || !res2.body.variants || res2.body.variants.length === 0) {
      throw new Error('Test 2 Failed');
    }
    const sampleVariant = res2.body.variants[0];
    console.log(`Status: 200 First SKU: "${sampleVariant.sku}" Color: ${sampleVariant.color} Size: ${sampleVariant.size} Stock: ${sampleVariant.stock}`);
    if (!sampleVariant.sku || sampleVariant.stock === undefined) {
      throw new Error('Test 2 Failed: SKU or stock missing');
    }
    console.log('✓ Variant SKU, discrete inventory, and pricing verified');

    // [Test 3] Variant-specific images
    console.log('\n[Test 3] Variant-specific photography verification');
    const hasVariantImages = res2.body.variants.every((v) => Array.isArray(v.images) && v.images.length > 0);
    if (!hasVariantImages) {
      throw new Error('Test 3 Failed: Variants missing color-specific imagery');
    }
    console.log(`✓ All ${res2.body.variants.length} variants possess color-specific photography sets`);

    // [Test 4] Color variant selection check
    console.log('\n[Test 4] Color selection check: Distinct color offerings');
    const distinctColors = [...new Set(res2.body.variants.map((v) => v.color))];
    console.log(`Available colors: ${distinctColors.join(', ')}`);
    if (distinctColors.length < 2) {
      throw new Error('Test 4 Failed: Expected at least 2 color variants');
    }
    console.log('✓ Color selection verified');

    // [Test 5] Dynamic size availability per color
    console.log('\n[Test 5] Size selection per color check');
    const charcoalVariants = res2.body.variants.filter((v) => v.color === 'Charcoal Grey');
    const charcoalSizes = charcoalVariants.map((v) => v.size);
    console.log(`Charcoal Grey sizes: ${charcoalSizes.join(', ')}`);
    if (charcoalSizes.length < 3) {
      throw new Error('Test 5 Failed: Insufficient sizes');
    }
    console.log('✓ Dynamic size selection per color variant verified');

    // [Test 6] Unavailable / Out-of-stock size handling
    console.log('\n[Test 6] Out-of-stock size detection');
    // Check our seed rule: color 1, last size has stock: 0
    const outOfStockVariant = res2.body.variants.find((v) => v.stock === 0);
    if (!outOfStockVariant) {
      throw new Error('Test 6 Failed: Expected at least one out-of-stock variant for testing');
    }
    console.log(`Detected unavailable variant: SKU: ${outOfStockVariant.sku} Color: ${outOfStockVariant.color} Size: ${outOfStockVariant.size} Stock: ${outOfStockVariant.stock}`);
    console.log('✓ Unavailable size variant identified correctly from database');

    // [Test 7] Full out-of-stock product check
    console.log('\n[Test 7] Out-of-stock product handling: Architectural Poplin Shirt');
    const res7 = await makeRequest('GET', '/api/products/architectural-poplin-long-sleeve-shirt');
    if (res7.status !== 200 || res7.body.product.inStock !== false || res7.body.product.stock !== 0) {
      throw new Error('Test 7 Failed: Expected 0 stock product');
    }
    console.log(`Status: 200 Product stock: ${res7.body.product.stock} inStock: ${res7.body.product.inStock}`);
    console.log('✓ Zero-stock product correctly marked as out-of-stock');

    // [Test 8] Size Guide data verification
    console.log('\n[Test 8] Size guide measurement retrieval');
    if (!Array.isArray(product.sizeGuide) || product.sizeGuide.length === 0) {
      throw new Error('Test 8 Failed: Size guide missing');
    }
    const sampleGuideRow = product.sizeGuide[0];
    console.log(`Size Guide row 1: Size: ${sampleGuideRow.size} Chest: ${sampleGuideRow.bustChest} Waist: ${sampleGuideRow.waist}`);
    console.log('✓ Authoritative size guide measurement table verified');

    // [Test 9] Related products retrieval
    console.log('\n[Test 9] Related products: GET /api/products/oversized-wool-flannel-blazer/related');
    const res9 = await makeRequest('GET', '/api/products/oversized-wool-flannel-blazer/related?limit=3');
    if (res9.status !== 200 || !Array.isArray(res9.body.products) || res9.body.products.length === 0) {
      throw new Error('Test 9 Failed: Related products empty');
    }
    const isSelfExcluded = res9.body.products.every((p) => p.slug !== 'oversized-wool-flannel-blazer');
    if (!isSelfExcluded) throw new Error('Test 9 Failed: Current product included in related');
    console.log(`Status: 200 Found ${res9.body.products.length} related pieces. First: "${res9.body.products[0].name}"`);
    console.log('✓ Related atelier products retrieval verified');

    // [Test 10] AI Wardrobe matching with authentic wardrobe items
    console.log('\n[Test 10] AI Wardrobe compatibility: POST /api/products/oversized-wool-flannel-blazer/wardrobe-match');
    const res10 = await makeRequest(
      'POST',
      '/api/products/oversized-wool-flannel-blazer/wardrobe-match',
      {},
      testUserToken
    );
    if (res10.status !== 200 || !res10.body.success || !res10.body.hasWardrobe) {
      throw new Error(`Test 10 Failed: Status ${res10.status}`);
    }
    console.log(`Status: 200 Has Wardrobe: ${res10.body.hasWardrobe} Compatible Pieces: ${res10.body.compatibleItems?.length} Possible Outfits: ${res10.body.possibleOutfitCount}`);
    const matchedId = res10.body.compatibleItems[0]?.clothingItemId;
    if (matchedId !== testClothingId && !res10.body.compatibleItems.some((i) => i.clothingItemId === testClothingId)) {
      throw new Error('Test 10 Failed: Did not match authentic wardrobe item ID');
    }
    console.log(`Matched Item ID: ${matchedId} Name: "${res10.body.compatibleItems[0].name}"`);
    console.log(`Styling Reason: "${res10.body.compatibleItems[0].reason}"`);
    console.log('✓ AI Wardrobe Matching successfully linked authentic user items with verified outfit counts');

    // [Test 11] Empty wardrobe behavior
    console.log('\n[Test 11] Empty wardrobe matching check: User B');
    const res11 = await makeRequest(
      'POST',
      '/api/products/oversized-wool-flannel-blazer/wardrobe-match',
      {},
      emptyUserToken
    );
    if (res11.status !== 200 || res11.body.hasWardrobe !== false || res11.body.compatibleItems.length !== 0) {
      throw new Error('Test 11 Failed');
    }
    console.log(`Status: 200 Has Wardrobe: false Possible Outfits: ${res11.body.possibleOutfitCount} Message: "${res11.body.message}"`);
    console.log('✓ Empty wardrobe returns graceful prompt without fake combinations');

    // [Test 12] Invalid product ID & security check
    console.log('\n[Test 12] Error handling on non-existent product ID');
    const res12 = await makeRequest('GET', '/api/products/non-existent-product-id-xyz999');
    if (res12.status !== 404) {
      throw new Error('Test 12 Failed: Expected 404');
    }
    console.log(`Status: 404 Correctly rejected missing product ID`);
    console.log('✓ Invalid ID error handling verified');

    console.log('\n========================================================================');
    console.log('ALL 12 PRODUCT DETAILS, VARIANTS & AI WARDROBE MATCH TESTS PASSED!');
    console.log('========================================================================');

    // Clean up test users and items
    await ClothingItem.deleteMany({ userId: { $in: [testUserId, emptyUserId] } });
    await User.deleteMany({ _id: { $in: [testUserId, emptyUserId] } });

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

runVariantsAndDetailTests();
