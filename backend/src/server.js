const bcrypt = require('bcryptjs');
const app = require('./app');
const connectDB = require('./config/db');
const env = require('./config/env');
const Admin = require('./models/Admin');

async function ensureInitialAdmin() {
  const email = (process.env.ADMIN_EMAIL || '').toLowerCase().trim();
  const password = process.env.ADMIN_PASSWORD || '';
  const name = process.env.ADMIN_NAME || 'GECWC Moderator';

  if (!email || !password || password.length < 8) return;

  const existingCount = await Admin.countDocuments();
  if (existingCount === 0) {
    const passwordHash = await bcrypt.hash(password, 12);
    await Admin.create({ email, passwordHash, name, role: 'superadmin' });
    console.log(`[Seed] Initial admin created: ${email}`);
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
