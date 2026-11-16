const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

const app = require('../src/app');
const connectDB = require('../src/config/db');
const { ClothingItem } = require('../src/models/ClothingItem');
const Outfit = require('../src/models/Outfit');
const OutfitSchedule = require('../src/models/OutfitSchedule');
const User = require('../src/models/User');

async function runAnalyticsTests() {
  console.log('--- REWEAR AI ANALYTICS & PROFILE INTEGRATION TESTS ---');

  await connectDB();

  const TEST_PORT = 5007;
  const server = app.listen(TEST_PORT, '127.0.0.1');
  const BASE_URL = `http://127.0.0.1:${TEST_PORT}/api`;

  let tokenUserA = null;
  let tokenUserB = null;
  let userAId = null;
  let userBId = null;

  let shirtId = null;
  let coatId = null;
  let trousersId = null;
  let shoesId = null;

  try {
    // 1. Setup User A
    const resA = await fetch(`${BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Gabrielle Chanel',
        email: `analytics_user_a_${Date.now()}@rewear.ai`,
        password: 'Password123!',
      }),
    });
    const dataA = await resA.json();
    tokenUserA = dataA.token;
    userAId = dataA.user._id;
    console.log('✓ Registered User A & acquired token');

    // 2. Setup User B (for user isolation checks)
    const resB = await fetch(`${BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Christian Dior',
        email: `analytics_user_b_${Date.now()}@rewear.ai`,
        password: 'Password123!',
      }),
    });
    const dataB = await resB.json();
    tokenUserB = dataB.token;
    userBId = dataB.user._id;
    console.log('✓ Registered User B & acquired token');

    // 3. Create clothing items for User A with varied wear counts
    const item1 = await ClothingItem.create({
      userId: userAId,
      name: 'Tweed Bouclé Jacket',
      category: 'outerwear',
      subcategory: 'jacket',
      primaryColor: 'Black',
      wearCount: 5,
      lastWornAt: new Date(),
      imageUrl: 'https://res.cloudinary.com/demo/image/upload/sample.jpg',
    });
    coatId = item1._id;

    const item2 = await ClothingItem.create({
      userId: userAId,
      name: 'Silk Pussy-Bow Blouse',
      category: 'tops',
      subcategory: 'blouse',
      primaryColor: 'Ivory',
      wearCount: 3,
      lastWornAt: new Date(Date.now() - 86400000),
      imageUrl: 'https://res.cloudinary.com/demo/image/upload/sample.jpg',
    });
    shirtId = item2._id;

    const item3 = await ClothingItem.create({
      userId: userAId,
      name: 'Wide-Leg Wool Trousers',
      category: 'bottoms',
      subcategory: 'trousers',
      primaryColor: 'Charcoal',
      wearCount: 0, // unworn
      imageUrl: 'https://res.cloudinary.com/demo/image/upload/sample.jpg',
    });
    trousersId = item3._id;

    const item4 = await ClothingItem.create({
      userId: userAId,
      name: 'Two-Tone Slingback Pumps',
      category: 'shoes',
      subcategory: 'heels',
      primaryColor: 'Beige',
      wearCount: 0, // unworn
      imageUrl: 'https://res.cloudinary.com/demo/image/upload/sample.jpg',
    });
    shoesId = item4._id;

    // Create a confirmed worn schedule for User A
    const outfit = await Outfit.create({
      userId: userAId,
      name: 'Classic Tweed & Silk Ensemble',
      description: 'Signature tailored look',
      style: 'Old Money',
      occasion: 'Everyday',
      clothingItems: [
        { clothingItemId: coatId, role: 'outerwear' },
        { clothingItemId: shirtId, role: 'top' },
      ],
      matchScore: 96,
    });

    await OutfitSchedule.create({
      userId: userAId,
      outfitId: outfit._id,
      scheduledDate: new Date(),
      occasion: 'Everyday',
      eventName: 'Atelier Review',
      status: 'worn',
    });

    console.log('✓ Created 4 wardrobe items & confirmed worn schedule for User A');

    // =========================================================================
    // TEST 1: Analytics Overview (GET /api/analytics/overview)
    // =========================================================================
    console.log('\n[Test 1] Analytics overview: GET /api/analytics/overview');
    const resOverview = await fetch(`${BASE_URL}/analytics/overview`, {
      headers: { Authorization: `Bearer ${tokenUserA}` },
    });
    const dataOverview = await resOverview.json();

    if (resOverview.status !== 200 || !dataOverview.success || !dataOverview.overview) {
      throw new Error(`Test 1 failed: ${JSON.stringify(dataOverview)}`);
    }

    const ov = dataOverview.overview;
    if (ov.totalClothingItems !== 4 || ov.wornItemsCount !== 2 || ov.wardrobeUtilization !== 50) {
      throw new Error(`Test 1 metrics mismatch: expected 4 items, 2 worn (50% utilization), got: ${JSON.stringify(ov)}`);
    }
    console.log(`Status: ${resOverview.status} Total Items: ${ov.totalClothingItems} Utilization: ${ov.wardrobeUtilization}% Worn: ${ov.wornItemsCount} Unworn: ${ov.unwornGarmentsCount}`);
    console.log(`Insights count: ${ov.insights.length} Top insight: "${ov.insights[0]}"`);
    console.log('✓ Wardrobe overview analytics calculated accurately');

    // =========================================================================
    // TEST 2: Category Distribution Analytics (GET /api/analytics/categories)
    // =========================================================================
    console.log('\n[Test 2] Category distribution: GET /api/analytics/categories');
    const resCat = await fetch(`${BASE_URL}/analytics/categories`, {
      headers: { Authorization: `Bearer ${tokenUserA}` },
    });
    const dataCat = await resCat.json();

    if (resCat.status !== 200 || !dataCat.success || !Array.isArray(dataCat.categories)) {
      throw new Error(`Test 2 failed: ${JSON.stringify(dataCat)}`);
    }

    const outerwear = dataCat.categories.find((c) => c.category === 'outerwear');
    if (!outerwear || outerwear.itemCount !== 1 || outerwear.totalWears !== 5) {
      throw new Error(`Test 2 outerwear breakdown mismatch: ${JSON.stringify(outerwear)}`);
    }
    console.log(`Status: ${resCat.status} Total categories: ${dataCat.categories.length} Outerwear wears: ${outerwear.totalWears}`);
    console.log('✓ Category distribution & wear counts aggregated');

    // =========================================================================
    // TEST 3: Most-Worn Clothing (GET /api/analytics/most-worn)
    // =========================================================================
    console.log('\n[Test 3] Most-worn garments: GET /api/analytics/most-worn');
    const resMost = await fetch(`${BASE_URL}/analytics/most-worn`, {
      headers: { Authorization: `Bearer ${tokenUserA}` },
    });
    const dataMost = await resMost.json();

    if (resMost.status !== 200 || !dataMost.success || dataMost.items.length !== 2) {
      throw new Error(`Test 3 failed: ${JSON.stringify(dataMost)}`);
    }
    if (dataMost.items[0]._id !== coatId.toString() || dataMost.items[0].wearCount !== 5) {
      throw new Error(`Test 3 rank mismatch: top piece should be Tweed Bouclé Jacket (5 wears), got: ${JSON.stringify(dataMost.items[0])}`);
    }
    console.log(`Status: ${resMost.status} Most worn piece: "${dataMost.items[0].name}" (Worn ${dataMost.items[0].wearCount} times)`);
    console.log('✓ Most-worn pieces ranked correctly by wear frequency');

    // =========================================================================
    // TEST 4: Least-Worn Clothing (GET /api/analytics/least-worn)
    // =========================================================================
    console.log('\n[Test 4] Least-worn garments: GET /api/analytics/least-worn');
    const resLeast = await fetch(`${BASE_URL}/analytics/least-worn`, {
      headers: { Authorization: `Bearer ${tokenUserA}` },
    });
    const dataLeast = await resLeast.json();

    if (resLeast.status !== 200 || !dataLeast.success || dataLeast.items.length === 0) {
      throw new Error(`Test 4 failed: ${JSON.stringify(dataLeast)}`);
    }
    if (dataLeast.items[0].wearCount !== 0) {
      throw new Error(`Test 4 expected unworn piece at top, got wearCount: ${dataLeast.items[0].wearCount}`);
    }
    console.log(`Status: ${resLeast.status} Least worn count: ${dataLeast.count} First item: "${dataLeast.items[0].name}" (Wear count: ${dataLeast.items[0].wearCount})`);
    console.log('✓ Least-worn pieces identified for capsule rediscovery');

    // =========================================================================
    // TEST 5: Monthly Wear Activity (GET /api/analytics/monthly-activity)
    // =========================================================================
    console.log('\n[Test 5] Monthly wear activity: GET /api/analytics/monthly-activity');
    const resMonthly = await fetch(`${BASE_URL}/analytics/monthly-activity`, {
      headers: { Authorization: `Bearer ${tokenUserA}` },
    });
    const dataMonthly = await resMonthly.json();

    if (resMonthly.status !== 200 || !dataMonthly.success || !Array.isArray(dataMonthly.monthlyActivity)) {
      throw new Error(`Test 5 failed: ${JSON.stringify(dataMonthly)}`);
    }
    if (dataMonthly.monthlyActivity.length !== 6 || dataMonthly.totalWornCount !== 1) {
      throw new Error(`Test 5 activity mismatch: ${JSON.stringify(dataMonthly)}`);
    }
    console.log(`Status: ${resMonthly.status} Total months tracked: ${dataMonthly.monthlyActivity.length} Confirmed schedule wears: ${dataMonthly.totalWornCount}`);
    console.log('✓ Monthly activity aggregation verified');

    // =========================================================================
    // TEST 6: Profile Retrieval (GET /api/users/profile)
    // =========================================================================
    console.log('\n[Test 6] Profile retrieval: GET /api/users/profile');
    const resProf = await fetch(`${BASE_URL}/users/profile`, {
      headers: { Authorization: `Bearer ${tokenUserA}` },
    });
    const dataProf = await resProf.json();

    if (resProf.status !== 200 || !dataProf.success || !dataProf.user) {
      throw new Error(`Test 6 failed: ${JSON.stringify(dataProf)}`);
    }
    console.log(`Status: ${resProf.status} Full Name: "${dataProf.user.fullName}" Email: ${dataProf.user.email}`);
    console.log('✓ Profile retrieved successfully');

    // =========================================================================
    // TEST 7: Profile Editing (PUT /api/auth/profile)
    // =========================================================================
    console.log('\n[Test 7] Edit profile name: PUT /api/auth/profile');
    const resEditProf = await fetch(`${BASE_URL}/auth/profile`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tokenUserA}`,
      },
      body: JSON.stringify({
        fullName: 'Coco Chanel',
      }),
    });
    const dataEditProf = await resEditProf.json();

    if (resEditProf.status !== 200 || !dataEditProf.success || dataEditProf.user.fullName !== 'Coco Chanel') {
      throw new Error(`Test 7 failed: ${JSON.stringify(dataEditProf)}`);
    }
    console.log(`Status: ${resEditProf.status} Updated name to: "${dataEditProf.user.fullName}"`);
    console.log('✓ Profile name updated');

    // =========================================================================
    // TEST 8: Profile Picture Update (PUT /api/auth/profile)
    // =========================================================================
    console.log('\n[Test 8] Update profile picture: PUT /api/auth/profile');
    const testAvatarUrl = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400';
    const resAvatar = await fetch(`${BASE_URL}/auth/profile`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tokenUserA}`,
      },
      body: JSON.stringify({
        profileImage: testAvatarUrl,
      }),
    });
    const dataAvatar = await resAvatar.json();

    if (resAvatar.status !== 200 || !dataAvatar.success || dataAvatar.user.profileImage !== testAvatarUrl) {
      throw new Error(`Test 8 failed: ${JSON.stringify(dataAvatar)}`);
    }
    console.log(`Status: ${resAvatar.status} Updated profile image URL: ${dataAvatar.user.profileImage.substring(0, 45)}...`);
    console.log('✓ Profile picture updated successfully');

    // =========================================================================
    // TEST 9: Preference Updates (PUT /api/users/profile)
    // =========================================================================
    console.log('\n[Test 9] Update style preferences: PUT /api/users/profile');
    const resPref = await fetch(`${BASE_URL}/users/profile`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tokenUserA}`,
      },
      body: JSON.stringify({
        stylePreferences: ['Old Money', 'Minimalist', 'Quiet Luxury'],
        favoriteColors: ['Black', 'Ivory', 'Beige'],
        preferredOccasions: ['Everyday', 'Office', 'Formal Event'],
      }),
    });
    const dataPref = await resPref.json();

    if (resPref.status !== 200 || !dataPref.success || dataPref.user.stylePreferences.length !== 3) {
      throw new Error(`Test 9 failed: ${JSON.stringify(dataPref)}`);
    }
    console.log(`Status: ${resPref.status} Styles: [${dataPref.user.stylePreferences.join(', ')}] Colors: [${dataPref.user.favoriteColors.join(', ')}]`);
    console.log('✓ Fashion preferences updated successfully');

    // =========================================================================
    // TEST 10: Change Password Verification (PUT /api/auth/change-password)
    // =========================================================================
    console.log('\n[Test 10] Change password verification: PUT /api/auth/change-password');
    // 10a. Wrong current password rejection
    const resBadPw = await fetch(`${BASE_URL}/auth/change-password`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tokenUserA}`,
      },
      body: JSON.stringify({
        currentPassword: 'WrongPassword!',
        newPassword: 'BrandNewPassword123!',
      }),
    });
    const dataBadPw = await resBadPw.json();
    if (resBadPw.status !== 401) {
      throw new Error(`Test 10a failed: Expected 401 for wrong current password, got ${resBadPw.status}`);
    }
    console.log(`Status: ${resBadPw.status} (Incorrect password correctly rejected)`);

    // 10b. Valid password change
    const resGoodPw = await fetch(`${BASE_URL}/auth/change-password`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tokenUserA}`,
      },
      body: JSON.stringify({
        currentPassword: 'Password123!',
        newPassword: 'BrandNewPassword123!',
      }),
    });
    const dataGoodPw = await resGoodPw.json();
    if (resGoodPw.status !== 200 || !dataGoodPw.success) {
      throw new Error(`Test 10b failed: ${JSON.stringify(dataGoodPw)}`);
    }
    console.log(`Status: ${resGoodPw.status} Message: "${dataGoodPw.message}"`);

    // Verify login with new password
    const resNewLogin = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: dataA.user.email,
        password: 'BrandNewPassword123!',
      }),
    });
    const dataNewLogin = await resNewLogin.json();
    if (resNewLogin.status !== 200 || !dataNewLogin.token) {
      throw new Error('Test 10c failed: Login with new password failed');
    }
    tokenUserA = dataNewLogin.token; // Update token
    console.log('✓ Password changed and re-authentication verified');

    // =========================================================================
    // TEST 11: User-Specific Access Restrictions
    // =========================================================================
    console.log('\n[Test 11] User isolation: User B accesses User A analytics');
    const resIso = await fetch(`${BASE_URL}/analytics/overview`, {
      headers: { Authorization: `Bearer ${tokenUserB}` },
    });
    const dataIso = await resIso.json();

    if (resIso.status !== 200 || dataIso.overview.totalClothingItems !== 0) {
      throw new Error(`Test 11 failed: User B should see 0 items, got ${dataIso.overview.totalClothingItems}`);
    }
    console.log(`Status: ${resIso.status} User B total items: ${dataIso.overview.totalClothingItems} (Zero data leakage)`);
    console.log('✓ Strict user-specific aggregation verified');

    // =========================================================================
    // TEST 12: Account Deletion with Cascade Cleanup (DELETE /api/auth/account)
    // =========================================================================
    console.log('\n[Test 12] Account deletion with cascade cleanup: DELETE /api/auth/account');
    // 12a. Rejection without password
    const resNoPw = await fetch(`${BASE_URL}/auth/account`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tokenUserA}`,
      },
      body: JSON.stringify({}),
    });
    if (resNoPw.status !== 400) {
      throw new Error(`Test 12a failed: Expected 400 when omitting password, got ${resNoPw.status}`);
    }

    // 12b. Confirm deletion with valid password
    const resDel = await fetch(`${BASE_URL}/auth/account`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tokenUserA}`,
      },
      body: JSON.stringify({
        password: 'BrandNewPassword123!',
      }),
    });
    const dataDel = await resDel.json();
    if (resDel.status !== 200 || !dataDel.success) {
      throw new Error(`Test 12b failed: ${JSON.stringify(dataDel)}`);
    }

    // Verify cascade cleanup in MongoDB
    const remainingItems = await ClothingItem.countDocuments({ userId: userAId });
    const remainingOutfits = await Outfit.countDocuments({ userId: userAId });
    const remainingSchedules = await OutfitSchedule.countDocuments({ userId: userAId });
    const remainingUser = await User.findById(userAId);

    if (remainingItems !== 0 || remainingOutfits !== 0 || remainingSchedules !== 0 || remainingUser !== null) {
      throw new Error('Test 12c failed: Cascade deletion did not clean all collections!');
    }
    console.log(`Status: ${resDel.status} Message: "${dataDel.message}"`);
    console.log('Remaining User A records -> Items: 0, Outfits: 0, Schedules: 0, User: null');
    console.log('✓ Account deletion and cascade cleanup verified');

    console.log('\n=============================================');
    console.log('ALL 12 ANALYTICS & PROFILE INTEGRATION TESTS PASSED!');
    console.log('=============================================\n');
  } catch (error) {
    console.error('Analytics tests encountered an error:', error);
    process.exitCode = 1;
  } finally {
    server.close();
    await mongoose.connection.close();
  }
}

runAnalyticsTests();
