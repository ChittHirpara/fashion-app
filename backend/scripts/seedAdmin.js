const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '..', '.env') });
dotenv.config();

const bcrypt = require('bcryptjs');
const connectDB = require('../src/config/db');
const User = require('../src/models/User');

const seedAdmin = async () => {
  try {
    await connectDB();

    const adminEmail = (process.env.ADMIN_EMAIL || 'admin@rewear.ai').toLowerCase().trim();
    const adminPassword = process.env.ADMIN_PASSWORD || 'AtelierAdmin2026!';
    const adminName = process.env.ADMIN_NAME || 'Atelier Master Admin';

    let admin = await User.findOne({ email: adminEmail });

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(adminPassword, salt);

    if (admin) {
      admin.role = 'admin';
      admin.fullName = adminName;
      admin.passwordHash = passwordHash;
      await admin.save();
      console.log(`[SeedAdmin] Existing user ${adminEmail} updated to ADMIN role.`);
    } else {
      admin = await User.create({
        fullName: adminName,
        email: adminEmail,
        passwordHash,
        role: 'admin',
        onboardingCompleted: true,
        styleProfileCompleted: true,
      });
      console.log(`[SeedAdmin] Successfully created initial Administrator account: ${adminEmail}`);
    }

    console.log(`[SeedAdmin] Role: ${admin.role}`);
    console.log(`[SeedAdmin] Admin account ready for management.`);
    process.exit(0);
  } catch (error) {
    console.error('[SeedAdmin] Error seeding administrator:', error.message);
    process.exit(1);
  }
};

if (require.main === module) {
  seedAdmin();
}

module.exports = { seedAdmin };
