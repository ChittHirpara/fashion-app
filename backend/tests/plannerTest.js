const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

const app = require('../src/app');
const connectDB = require('../src/config/db');
const { ClothingItem } = require('../src/models/ClothingItem');
const Outfit = require('../src/models/Outfit');

async function runPlannerTests() {
  console.log('--- REWEAR AI SMART OUTFIT PLANNER INTEGRATION TESTS ---');

  await connectDB();

  const TEST_PORT = 5005;
  const server = app.listen(TEST_PORT, '127.0.0.1');
  const BASE_URL = `http://127.0.0.1:${TEST_PORT}/api`;

  let tokenUserA = null;
  let tokenUserB = null;
  let userAId = null;
  let userBId = null;

  let topId = null;
  let bottomId = null;
  let userAOutfitId = null;
  let scheduleId = null;

  try {
    // 1. Setup User A
    const resA = await fetch(`${BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Victoria Beckham',
        email: `planner_user_a_${Date.now()}@rewear.ai`,
        password: 'Password123!',
      }),
    });
    const dataA = await resA.json();
    tokenUserA = dataA.token;
    userAId = dataA.user._id;
    console.log('✓ Registered User A & acquired token');

    // Setup User B (for user isolation checks)
    const resB = await fetch(`${BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'David Beckham',
        email: `planner_user_b_${Date.now()}@rewear.ai`,
        password: 'Password123!',
      }),
    });
    const dataB = await resB.json();
    tokenUserB = dataB.token;
    userBId = dataB.user._id;
    console.log('✓ Registered User B & acquired token');

    // Create clothing items for User A
    const topItem = await ClothingItem.create({
      userId: userAId,
      name: 'Oversized Poplin Shirt',
      category: 'tops',
      subcategory: 'shirt',
      primaryColor: 'white',
      imageUrl: 'http://localhost:5000/uploads/poplin.jpg',
    });
    topId = String(topItem._id);

    const bottomItem = await ClothingItem.create({
      userId: userAId,
      name: 'Pleated Wool Trousers',
      category: 'bottoms',
      subcategory: 'trousers',
      primaryColor: 'charcoal',
      imageUrl: 'http://localhost:5000/uploads/wool-trousers.jpg',
    });
    bottomId = String(bottomItem._id);

    // Create a saved Outfit for User A
    const outfit = await Outfit.create({
      userId: userAId,
      name: 'Monochrome Office Edit',
      description: 'Clean poplin shirt and pleated wool trousers.',
      style: 'Minimalist',
      occasion: 'Office',
      clothingItems: [
        { clothingItemId: topId, role: 'top' },
        { clothingItemId: bottomId, role: 'bottom' },
      ],
      stylingTips: ['Tuck in the shirt cleanly.'],
      colorHarmony: 'Crisp white with deep charcoal',
      matchScore: 95,
    });
    userAOutfitId = String(outfit._id);
    console.log('✓ Created test Outfit for User A:', userAOutfitId);

    // [Test 1] Outfit Scheduling: POST /api/planner
    console.log('\n[Test 1] Outfit scheduling: POST /api/planner');
    const scheduledDate = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(); // 2 days in future
    const scheduleRes = await fetch(`${BASE_URL}/planner`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tokenUserA}`,
      },
      body: JSON.stringify({
        outfitId: userAOutfitId,
        scheduledDate,
        occasion: 'Office',
        eventName: 'Quarterly Board Review',
        notes: 'Bring portfolio and leather notebook',
        reminderEnabled: true,
        reminderTime: '08:00',
      }),
    });
    const scheduleData = await scheduleRes.json();
    console.log('Schedule Status:', scheduleRes.status);
    if (scheduleRes.status !== 201 || !scheduleData.schedule) {
      throw new Error(`Failed to schedule outfit: ${JSON.stringify(scheduleData)}`);
    }
    scheduleId = scheduleData.schedule._id;
    console.log('Schedule ID created:', scheduleId);
    console.log('Populated Outfit Name:', scheduleData.schedule.outfitId.name);
    console.log('✓ Outfit successfully scheduled on calendar');

    // [Test 2] Monthly calendar date-range filtering: GET /api/planner
    console.log('\n[Test 2] Date-range filtering: GET /api/planner?startDate=...&endDate=...');
    const now = new Date();
    const startDate = new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString();
    const endDate = new Date(now.getTime() + 10 * 24 * 60 * 60 * 1000).toISOString();

    const rangeRes = await fetch(`${BASE_URL}/planner?startDate=${startDate}&endDate=${endDate}`, {
      headers: { Authorization: `Bearer ${tokenUserA}` },
    });
    const rangeData = await rangeRes.json();
    console.log('Range Status:', rangeRes.status, 'Count:', rangeData.count);
    if (rangeRes.status !== 200 || rangeData.count !== 1) {
      throw new Error(`Expected 1 schedule in date range, got: ${rangeData.count}`);
    }
    console.log('✓ Date-range filtering verified');

    // [Test 3] Single schedule retrieval: GET /api/planner/:id
    console.log('\n[Test 3] Get single schedule by ID: GET /api/planner/:id');
    const getRes = await fetch(`${BASE_URL}/planner/${scheduleId}`, {
      headers: { Authorization: `Bearer ${tokenUserA}` },
    });
    const getData = await getRes.json();
    console.log('Status:', getRes.status, 'Event:', getData.schedule.eventName);
    if (getRes.status !== 200 || getData.schedule.eventName !== 'Quarterly Board Review') {
      throw new Error('Failed to retrieve single schedule');
    }
    console.log('✓ Schedule retrieval by ID passed');

    // [Test 4] Outfit schedule editing: PUT /api/planner/:id
    console.log('\n[Test 4] Edit scheduled look: PUT /api/planner/:id');
    const updateRes = await fetch(`${BASE_URL}/planner/${scheduleId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tokenUserA}`,
      },
      body: JSON.stringify({
        eventName: 'Annual Executive Summit',
        notes: 'Carry black blazer as backup layer',
      }),
    });
    const updateData = await updateRes.json();
    console.log('Update Status:', updateRes.status, 'New Event Name:', updateData.schedule.eventName);
    if (updateRes.status !== 200 || updateData.schedule.eventName !== 'Annual Executive Summit') {
      throw new Error('Failed to update schedule');
    }
    console.log('✓ Schedule edited successfully');

    // [Test 5] Status transition to 'skipped': PATCH /api/planner/:id/status
    console.log('\n[Test 5] Status update to skipped: PATCH /api/planner/:id/status');
    const skipRes = await fetch(`${BASE_URL}/planner/${scheduleId}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tokenUserA}`,
      },
      body: JSON.stringify({ status: 'skipped' }),
    });
    const skipData = await skipRes.json();
    console.log('Status:', skipRes.status, 'Current Status:', skipData.status);
    if (skipRes.status !== 200 || skipData.status !== 'skipped') {
      throw new Error('Failed to mark schedule as skipped');
    }
    // Verify garments wear count is still 0
    const topCheck1 = await ClothingItem.findById(topId);
    if (topCheck1.wearCount !== 0) {
      throw new Error('Skipped outfit should not increment wear count');
    }
    console.log('✓ Skipped status set and wearCount correctly remains 0');

    // [Test 6 & 7] Wear confirmation: transition to 'worn' & verify wearCount increment
    console.log('\n[Test 6 & 7] Confirm wear: transition to worn & increment garments wear metrics');
    const wearRes = await fetch(`${BASE_URL}/planner/${scheduleId}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tokenUserA}`,
      },
      body: JSON.stringify({ status: 'worn' }),
    });
    const wearData = await wearRes.json();
    console.log('Wear Status:', wearRes.status, 'Status:', wearData.status, 'Garments Updated:', wearData.garmentsUpdatedCount);
    if (wearRes.status !== 200 || wearData.status !== 'worn' || wearData.garmentsUpdatedCount !== 2) {
      throw new Error('Failed wear confirmation or garments count mismatch');
    }

    const topCheck2 = await ClothingItem.findById(topId);
    console.log('Top wearCount after wear confirmation:', topCheck2.wearCount, 'lastWornAt:', topCheck2.lastWornAt);
    if (topCheck2.wearCount !== 1 || !topCheck2.lastWornAt) {
      throw new Error('Expected top wearCount to be 1 and lastWornAt to be updated');
    }
    console.log('✓ Wear confirmation updated both schedule status and garment wear metrics');

    // [Test 8] Duplicate wear protection
    console.log('\n[Test 8] Duplicate wear protection: tapping worn again should NOT increment wearCount');
    const dupWearRes = await fetch(`${BASE_URL}/planner/${scheduleId}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tokenUserA}`,
      },
      body: JSON.stringify({ status: 'worn' }),
    });
    const dupWearData = await dupWearRes.json();
    console.log('Duplicate wear update garments updated:', dupWearData.garmentsUpdatedCount);

    const topCheck3 = await ClothingItem.findById(topId);
    console.log('Top wearCount after second worn request:', topCheck3.wearCount);
    if (topCheck3.wearCount !== 1) {
      throw new Error(`Duplicate wear detected: wearCount was incremented to ${topCheck3.wearCount}`);
    }
    console.log('✓ Duplicate wear protection verified: wearCount remains strictly 1');

    // [Test 9] Wear history retrieval: GET /api/planner/history
    console.log('\n[Test 9] Wear history retrieval: GET /api/planner/history');
    const histRes = await fetch(`${BASE_URL}/planner/history?occasion=Office`, {
      headers: { Authorization: `Bearer ${tokenUserA}` },
    });
    const histData = await histRes.json();
    console.log('History Status:', histRes.status, 'Count:', histData.count);
    if (histRes.status !== 200 || histData.count !== 1) {
      throw new Error('Failed to retrieve wear history');
    }
    console.log('Frequently Worn Outfits count:', histData.frequentlyWornOutfits.length);
    console.log('✓ Wear history and frequency analytics returned accurately');

    // [Test 11] User-specific access restrictions: User B cannot access or modify User A schedule
    console.log('\n[Test 11] User-specific access restriction check');
    const crossAccess = await fetch(`${BASE_URL}/planner/${scheduleId}`, {
      headers: { Authorization: `Bearer ${tokenUserB}` },
    });
    console.log('Cross User Access Status:', crossAccess.status);
    if (crossAccess.status !== 404) {
      throw new Error(`Expected 404 access denied for User B, got: ${crossAccess.status}`);
    }

    const crossDelete = await fetch(`${BASE_URL}/planner/${scheduleId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${tokenUserB}` },
    });
    if (crossDelete.status !== 404) {
      throw new Error('Expected 404 on cross user delete');
    }
    console.log('✓ User isolation confirmed: User B cannot access or mutate User A schedules');

    // [Test 10] Schedule deletion: DELETE /api/planner/:id
    console.log('\n[Test 10] Schedule deletion: DELETE /api/planner/:id');
    const delRes = await fetch(`${BASE_URL}/planner/${scheduleId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${tokenUserA}` },
    });
    const delData = await delRes.json();
    console.log('Delete Status:', delRes.status, 'Message:', delData.message);
    if (delRes.status !== 200) {
      throw new Error('Failed to delete schedule');
    }

    const verifyDel = await fetch(`${BASE_URL}/planner/${scheduleId}`, {
      headers: { Authorization: `Bearer ${tokenUserA}` },
    });
    if (verifyDel.status !== 404) {
      throw new Error('Expected 404 after schedule deletion');
    }
    console.log('✓ Schedule deleted and verified 404');

    console.log('\n=============================================');
    console.log('ALL 11 SMART OUTFIT PLANNER TESTS PASSED!');
    console.log('=============================================\n');
  } catch (error) {
    console.error('\n❌ Planner Test Suite Failed:', error.message);
    process.exit(1);
  } finally {
    server.close();
    await mongoose.connection.close();
  }
}

runPlannerTests();
