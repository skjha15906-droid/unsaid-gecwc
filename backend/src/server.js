const bcrypt = require('bcryptjs');
const app = require('./app');
const connectDB = require('./config/db');
const env = require('./config/env');
const Admin = require('./models/Admin');

async function ensureInitialAdmin() {
  const username = (process.env.ADMIN_USERNAME || '').toLowerCase().trim();
  const email = (process.env.ADMIN_EMAIL || '').toLowerCase().trim();
  const password = process.env.ADMIN_PASSWORD || '';
  const name = process.env.ADMIN_NAME || 'GECWC Moderator';

  if ((!username && !email) || !password || password.length < 8) return;

  const passwordHash = await bcrypt.hash(password, 12);
  const query = username
    ? { $or: [{ username }, ...(email ? [{ email }] : [])] }
    : { email };

  const existing = await Admin.findOne(query);
  if (existing) {
    if (username) existing.username = username;
    if (email) existing.email = email;
    existing.passwordHash = passwordHash;
    existing.name = name;
    await existing.save();
    console.log(`[Seed] Synced admin account: ${username || email}`);
  } else {
    await Admin.create({
      ...(username ? { username } : {}),
      ...(email ? { email } : {}),
      passwordHash,
      name,
      role: 'superadmin',
    });
    console.log(`[Seed] Initial admin created: ${username || email}`);
  }
}

async function startServer() {
  try {
    await connectDB();
    await ensureInitialAdmin();
    app.listen(env.port, () => {
      console.log(`[Server] UNSAID - GECWC API running on port ${env.port} (${env.nodeEnv})`);
    });
  } catch (err) {
    console.error('[Server] Failed to start:', err.message);
    process.exit(1);
  }
}

startServer();
