const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT || '5000', 10),
  mongodbUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/unsaid_gecwc',
  jwtSecret: process.env.JWT_SECRET || 'dev_fallback_jwt_secret_do_not_use_in_prod',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  cookieName: process.env.COOKIE_NAME || 'unsaid_admin_token',
  anonSessionSecret: process.env.ANON_SESSION_SECRET || 'dev_fallback_anon_secret_do_not_use_in_prod',
  clientUrls: (process.env.CLIENT_URL || 'http://localhost:5173')
    .split(',')
    .map((u) => u.trim())
    .filter(Boolean),
};

if (env.nodeEnv === 'production') {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    throw new Error('FATAL: JWT_SECRET must be set and at least 32 characters in production.');
  }
  if (!process.env.ANON_SESSION_SECRET || process.env.ANON_SESSION_SECRET.length < 32) {
    throw new Error('FATAL: ANON_SESSION_SECRET must be set and at least 32 characters in production.');
  }
  if (!process.env.MONGODB_URI) {
    throw new Error('FATAL: MONGODB_URI must be set in production.');
  }
}

module.exports = env;
