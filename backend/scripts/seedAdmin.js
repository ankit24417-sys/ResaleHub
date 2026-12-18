import '../config/env.js';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import User from '../models/User.js';

const STRONG_PW_RE = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{12,}$/;

async function seedAdmin() {
  const email = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || '';
  const name = (process.env.ADMIN_NAME || 'ResaleHub Administrator').trim();

  if (!email || !password) {
    console.error('ADMIN_EMAIL and ADMIN_PASSWORD must be provided via environment.');
    process.exit(1);
  }

  if (!STRONG_PW_RE.test(password)) {
    console.error(
      'ADMIN_PASSWORD must be at least 12 characters and include uppercase, lowercase, number, and symbol.'
    );
    process.exit(1);
  }

  await connectDB();

  let user = await User.findOne({ email });
  if (user) {
    user.role = 'admin';
    user.password = password;
    user.isVerified = true;
    user.tokenVersion = (user.tokenVersion || 0) + 1;
    user.failedLoginAttempts = 0;
    user.lockUntil = null;
    if (!user.name) user.name = name;
    await user.save();
    console.log(`[Admin Seed] Promoted/updated existing admin user: ${email}`);
  } else {
    user = await User.create({
      name,
      email,
      password,
      role: 'admin',
      company: 'ResaleHub Operations',
      isVerified: true,
    });
    console.log(`[Admin Seed] Created new admin user: ${email}`);
  }

  await mongoose.connection.close();
}

seedAdmin().catch(async (err) => {
  console.error('[Admin Seed] Error:', err.message);
  try {
    await mongoose.connection.close();
  } catch {
    // ignore close error
  }
  process.exit(1);
});
