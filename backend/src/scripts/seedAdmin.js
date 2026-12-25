const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Admin = require('../models/Admin');
require('../config/env');

async function seedAdmin() {
  const email = (process.env.ADMIN_EMAIL || '').toLowerCase().trim();
  const password = process.env.ADMIN_PASSWORD || '';
  const name = process.env.ADMIN_NAME || 'GECWC Moderator';

  if (!email || !password || password.length < 8) {
    console.error('Error: Set ADMIN_EMAIL and ADMIN_PASSWORD (min 8 chars) in .env before seeding.');
    process.exit(1);
  }

  await connectDB();

  const existing = await Admin.findOne({ email });
  const passwordHash = await bcrypt.hash(password, 12);

  if (existing) {
    existing.passwordHash = passwordHash;
    existing.name = name;
    await existing.save();
    console.log(`[Seed] Updated existing admin account: ${email}`);
  } else {
    await Admin.create({
      email,
      passwordHash,
      name,
      role: 'superadmin',
    });
    console.log(`[Seed] Created admin account: ${email}`);
  }

  await mongoose.disconnect();
  process.exit(0);
}

seedAdmin().catch((err) => {
  console.error('[Seed] Failed:', err.message);
  process.exit(1);
});
