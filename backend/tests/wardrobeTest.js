const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

const app = require('../src/app');
const connectDB = require('../src/config/db');

async function runWardrobeTests() {
  console.log('--- REWEAR AI DIGITAL WARDROBE API INTEGRATION TESTS ---');

  await connectDB();

  const TEST_PORT = 5002;
  const server = app.listen(TEST_PORT, '127.0.0.1');
  const BASE_URL = `http://127.0.0.1:${TEST_PORT}/api`;

  let authToken = null;
  let testItemId = null;
  const testEmail = `wardrobe_user_${Date.now()}@rewear.ai`;
  const testPassword = 'Password123!';

  try {
    // 1. Register test user
    console.log('\n[Test 1] User registration for wardrobe tests');
    const registerRes = await fetch(`${BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Elena Rostova',
        email: testEmail,
        password: testPassword,
      }),
    });
    const registerData = await registerRes.json();
    if (registerRes.status !== 201 || !registerData.token) {
      throw new Error(`Registration failed: ${JSON.stringify(registerData)}`);
    }
    authToken = registerData.token;
    console.log('✓ Registered test user & acquired token');

    // Create a 1x1 dummy transparent PNG image buffer
    const dummyPngBuffer = Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
      'base64'
    );

    // 2. Test POST /api/wardrobe/analyze using multipart FormData
    console.log('\n[Test 2] AI clothing analysis: POST /api/wardrobe/analyze');
    const analyzeFormData = new FormData();
    const blob = new Blob([dummyPngBuffer], { type: 'image/png' });
    analyzeFormData.append('image', blob, 'test-shirt.png');

    const analyzeRes = await fetch(`${BASE_URL}/wardrobe/analyze`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${authToken}` },
      body: analyzeFormData,
    });
    const analyzeData = await analyzeRes.json();
    console.log('Status:', analyzeRes.status);
    console.log('Analysis output:', analyzeData.analysis);
    if (analyzeRes.status !== 200 || !analyzeData.analysis?.category) {
      throw new Error(`Analyze failed: ${JSON.stringify(analyzeData)}`);
    }
    console.log('✓ AI Clothing Analysis endpoint passed');

    // 3. Test POST /api/wardrobe (Create clothing item)
    console.log('\n[Test 3] Create clothing item: POST /api/wardrobe');
    const createFormData = new FormData();
    createFormData.append('image', blob, 'cream-linen-blazer.png');
    createFormData.append('name', 'Cream Tailored Linen Blazer');
    createFormData.append('category', 'outerwear');
    createFormData.append('subcategory', 'blazer');
    createFormData.append('primaryColor', 'beige');
    createFormData.append('secondaryColors', JSON.stringify(['white']));
    createFormData.append('pattern', 'solid');
    createFormData.append('occasions', JSON.stringify(['office', 'casual', 'party']));
    createFormData.append('styleTags', JSON.stringify(['minimalist', 'old money', 'classic']));

    const createRes = await fetch(`${BASE_URL}/wardrobe`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${authToken}` },
      body: createFormData,
    });
    const createData = await createRes.json();
    console.log('Status:', createRes.status);
    console.log('Created item:', createData.item?.name, 'ID:', createData.item?._id);
    if (createRes.status !== 201 || !createData.item?._id) {
      throw new Error(`Create clothing item failed: ${JSON.stringify(createData)}`);
    }
    testItemId = createData.item._id;
    console.log('✓ Clothing item created in MongoDB');

    // 4. Test GET /api/wardrobe (List all items)
    console.log('\n[Test 4] List wardrobe items: GET /api/wardrobe');
    const listRes = await fetch(`${BASE_URL}/wardrobe`, {
      headers: { Authorization: `Bearer ${authToken}` },
    });
    const listData = await listRes.json();
    console.log('Status:', listRes.status, 'Total items:', listData.total);
    if (listRes.status !== 200 || listData.total < 1) {
      throw new Error(`List items failed: ${JSON.stringify(listData)}`);
    }
    console.log('✓ List wardrobe items passed');

    // 5. Test category filtering: GET /api/wardrobe?category=outerwear
    console.log('\n[Test 5] Category filtering: GET /api/wardrobe?category=outerwear');
    const filterRes = await fetch(`${BASE_URL}/wardrobe?category=outerwear`, {
      headers: { Authorization: `Bearer ${authToken}` },
    });
    const filterData = await filterRes.json();
    console.log('Status:', filterRes.status, 'Count:', filterData.count);
    if (filterRes.status !== 200 || filterData.count !== 1) {
      throw new Error(`Filter failed: ${JSON.stringify(filterData)}`);
    }
    console.log('✓ Category filter passed');

    // 6. Test search: GET /api/wardrobe?search=linen
    console.log('\n[Test 6] Search functionality: GET /api/wardrobe?search=linen');
    const searchRes = await fetch(`${BASE_URL}/wardrobe?search=linen`, {
      headers: { Authorization: `Bearer ${authToken}` },
    });
    const searchData = await searchRes.json();
    console.log('Status:', searchRes.status, 'Search count:', searchData.count);
    if (searchRes.status !== 200 || searchData.count !== 1) {
      throw new Error(`Search failed: ${JSON.stringify(searchData)}`);
    }
    console.log('✓ Search query passed');

    // 7. Test GET /api/wardrobe/:id (Single item)
    console.log(`\n[Test 7] Get item by ID: GET /api/wardrobe/${testItemId}`);
    const getByIdRes = await fetch(`${BASE_URL}/wardrobe/${testItemId}`, {
      headers: { Authorization: `Bearer ${authToken}` },
    });
    const getByIdData = await getByIdRes.json();
    console.log('Status:', getByIdRes.status, 'Name:', getByIdData.item?.name);
    if (getByIdRes.status !== 200 || getByIdData.item?._id !== testItemId) {
      throw new Error(`Get by ID failed: ${JSON.stringify(getByIdData)}`);
    }
    console.log('✓ Get by ID passed');

    // 8. Test PATCH /api/wardrobe/:id/favorite (Toggle favorite)
    console.log(`\n[Test 8] Toggle favorite: PATCH /api/wardrobe/${testItemId}/favorite`);
    const favRes = await fetch(`${BASE_URL}/wardrobe/${testItemId}/favorite`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${authToken}` },
    });
    const favData = await favRes.json();
    console.log('Status:', favRes.status, 'isFavorite:', favData.isFavorite);
    if (favRes.status !== 200 || favData.isFavorite !== true) {
      throw new Error(`Favorite toggle failed: ${JSON.stringify(favData)}`);
    }
    console.log('✓ Favorite toggle passed');

    // 9. Test PATCH /api/wardrobe/:id/wear (Record wear count)
    console.log(`\n[Test 9] Record wear: PATCH /api/wardrobe/${testItemId}/wear`);
    const wearRes = await fetch(`${BASE_URL}/wardrobe/${testItemId}/wear`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${authToken}` },
    });
    const wearData = await wearRes.json();
    console.log('Status:', wearRes.status, 'wearCount:', wearData.wearCount);
    if (wearRes.status !== 200 || wearData.wearCount !== 1) {
      throw new Error(`Wear count failed: ${JSON.stringify(wearData)}`);
    }
    console.log('✓ Wear count recorded');

    // 10. Test PUT /api/wardrobe/:id (Update item details)
    console.log(`\n[Test 10] Update item: PUT /api/wardrobe/${testItemId}`);
    const updateRes = await fetch(`${BASE_URL}/wardrobe/${testItemId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({
        name: 'Updated Luxury Linen Blazer',
        primaryColor: 'champagne',
      }),
    });
    const updateData = await updateRes.json();
    console.log('Status:', updateRes.status, 'Updated Name:', updateData.item?.name);
    if (updateRes.status !== 200 || updateData.item?.name !== 'Updated Luxury Linen Blazer') {
      throw new Error(`Update item failed: ${JSON.stringify(updateData)}`);
    }
    console.log('✓ Item details updated');

    // 11. Test DELETE /api/wardrobe/:id
    console.log(`\n[Test 11] Delete item: DELETE /api/wardrobe/${testItemId}`);
    const deleteRes = await fetch(`${BASE_URL}/wardrobe/${testItemId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${authToken}` },
    });
    const deleteData = await deleteRes.json();
    console.log('Status:', deleteRes.status, 'Message:', deleteData.message);
    if (deleteRes.status !== 200 || deleteData.success !== true) {
      throw new Error(`Delete failed: ${JSON.stringify(deleteData)}`);
    }
    console.log('✓ Item deleted');

    // 12. Verify item is gone
    const verifyRes = await fetch(`${BASE_URL}/wardrobe/${testItemId}`, {
      headers: { Authorization: `Bearer ${authToken}` },
    });
    if (verifyRes.status !== 404) {
      throw new Error(`Expected 404 for deleted item, got ${verifyRes.status}`);
    }
    console.log('✓ Verified deleted item returns 404');

    console.log('\n=============================================');
    console.log('ALL 12 DIGITAL WARDROBE API TESTS PASSED!');
    console.log('=============================================\n');
  } finally {
    server.close();
    await mongoose.connection.close();
  }
}

runWardrobeTests().catch((err) => {
  console.error('\n❌ Wardrobe Test Error:', err);
  process.exit(1);
});
