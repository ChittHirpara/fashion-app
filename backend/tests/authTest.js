const mongoose = require('mongoose');
const path = require('path');
const dotenv = require('dotenv');
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const app = require('../src/app');
const connectDB = require('../src/config/db');

async function runTests() {
  console.log('--- REWEAR AI BACKEND API INTEGRATION TESTS ---');

  // Connect to DB
  await connectDB();

  // Start HTTP server on port 5001 for testing
  const TEST_PORT = 5001;
  const server = app.listen(TEST_PORT, '127.0.0.1');

  const BASE_URL = `http://127.0.0.1:${TEST_PORT}/api`;

  let authToken = null;
  const testEmail = `test_user_${Date.now()}@rewear.ai`;
  const testPassword = 'Password123!';

  try {
    // 1. Health check
    console.log('\n[Test 1] Health check: GET /api/health');
    const healthRes = await fetch(`${BASE_URL}/health`);
    const healthData = await healthRes.json();
    console.log('Response:', healthData);
    if (healthRes.status !== 200 || healthData.status !== 'online') {
      throw new Error('Health check failed');
    }
    console.log('✓ Health check passed');

    // 2. Register
    console.log('\n[Test 2] Registration: POST /api/auth/register');
    const registerRes = await fetch(`${BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Clara Vane',
        email: testEmail,
        password: testPassword,
      }),
    });
    const registerData = await registerRes.json();
    console.log('Status:', registerRes.status);
    console.log('Response:', {
      success: registerData.success,
      message: registerData.message,
      hasToken: !!registerData.token,
      user: registerData.user?.email,
    });
    if (registerRes.status !== 201 || !registerData.token) {
      throw new Error('Registration failed');
    }
    authToken = registerData.token;
    console.log('✓ Registration passed');

    // 3. Duplicate email test
    console.log('\n[Test 3] Duplicate email rejection: POST /api/auth/register');
    const duplicateRes = await fetch(`${BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Clara Duplicate',
        email: testEmail,
        password: testPassword,
      }),
    });
    const duplicateData = await duplicateRes.json();
    console.log('Status:', duplicateRes.status, 'Message:', duplicateData.message);
    if (duplicateRes.status !== 400 || duplicateData.success !== false) {
      throw new Error('Duplicate email test failed');
    }
    console.log('✓ Duplicate registration correctly rejected');

    // 4. Login with correct credentials
    console.log('\n[Test 4] Login: POST /api/auth/login');
    const loginRes = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: testEmail,
        password: testPassword,
      }),
    });
    const loginData = await loginRes.json();
    console.log('Status:', loginRes.status, 'hasToken:', !!loginData.token);
    if (loginRes.status !== 200 || !loginData.token) {
      throw new Error('Login failed');
    }
    authToken = loginData.token; // refresh token
    console.log('✓ Login passed');

    // 5. Login with invalid password
    console.log('\n[Test 5] Invalid password rejection: POST /api/auth/login');
    const badLoginRes = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: testEmail,
        password: 'wrong_password',
      }),
    });
    const badLoginData = await badLoginRes.json();
    console.log('Status:', badLoginRes.status, 'Message:', badLoginData.message);
    if (badLoginRes.status !== 401) {
      throw new Error('Bad password was not rejected with 401');
    }
    console.log('✓ Invalid password correctly rejected with 401');

    // 6. Get Current User (GET /api/auth/me)
    console.log('\n[Test 6] Protected session verification: GET /api/auth/me');
    const meRes = await fetch(`${BASE_URL}/auth/me`, {
      headers: { Authorization: `Bearer ${authToken}` },
    });
    const meData = await meRes.json();
    console.log('Status:', meRes.status, 'User:', meData.user?.fullName);
    if (meRes.status !== 200 || meData.user?.email !== testEmail) {
      throw new Error('Auth me check failed');
    }
    console.log('✓ Protected /api/auth/me passed');

    // 7. Update Style Profile (PUT /api/users/profile)
    console.log('\n[Test 7] Style profile setup: PUT /api/users/profile');
    const profileRes = await fetch(`${BASE_URL}/users/profile`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({
        stylePreferences: ['Minimalist', 'Old Money', 'Casual'],
        favoriteColors: ['Black', 'Beige', 'White'],
        preferredOccasions: ['Everyday', 'Office'],
        fashionPreferences: 'Women',
      }),
    });
    const profileData = await profileRes.json();
    console.log('Status:', profileRes.status, 'Profile Completed:', profileData.user?.styleProfileCompleted);
    if (
      profileRes.status !== 200 ||
      !profileData.user?.styleProfileCompleted ||
      profileData.user?.stylePreferences.length !== 3
    ) {
      throw new Error('Profile update failed');
    }
    console.log('✓ Style profile updated successfully');

    // 8. Get Style Profile (GET /api/users/profile)
    console.log('\n[Test 8] Fetch style profile: GET /api/users/profile');
    const getProfileRes = await fetch(`${BASE_URL}/users/profile`, {
      headers: { Authorization: `Bearer ${authToken}` },
    });
    const getProfileData = await getProfileRes.json();
    console.log('Status:', getProfileRes.status, 'Styles:', getProfileData.user?.stylePreferences);
    if (getProfileRes.status !== 200 || getProfileData.user?.fashionPreferences !== 'Women') {
      throw new Error('Get profile failed');
    }
    console.log('✓ Style profile read back successfully');

    // 9. Forgot password request (POST /api/auth/forgot-password)
    console.log('\n[Test 9] Forgot password: POST /api/auth/forgot-password');
    const forgotRes = await fetch(`${BASE_URL}/auth/forgot-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: testEmail }),
    });
    const forgotData = await forgotRes.json();
    console.log('Status:', forgotRes.status, 'Message:', forgotData.message);
    if (forgotRes.status !== 200) {
      throw new Error('Forgot password failed');
    }
    console.log('✓ Forgot password request passed');

    console.log('\n=========================================');
    console.log('ALL 9 BACKEND INTEGRATION TESTS PASSED!');
    console.log('=========================================\n');
  } finally {
    // Cleanup & Close server & DB
    server.close();
    await mongoose.connection.close();
  }
}

runTests().catch((err) => {
  console.error('\n❌ Test Error:', err);
  process.exit(1);
});
