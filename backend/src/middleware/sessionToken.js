const crypto = require('crypto');
const env = require('../config/env');

const ANON_COOKIE_NAME = 'unsaid_anon_sid';

/**
 * Ensures each anonymous visitor has a signed/hashed session identifier
 * stored in an HTTP-only cookie, without storing raw IP addresses.
 */
function ensureAnonSession(req, res, next) {
  let rawToken = req.cookies?.[ANON_COOKIE_NAME];
  if (!rawToken || typeof rawToken !== 'string' || rawToken.length < 16) {
    rawToken = crypto.randomBytes(24).toString('hex');
    res.cookie(ANON_COOKIE_NAME, rawToken, {
      httpOnly: true,
      secure: env.nodeEnv === 'production',
      sameSite: env.nodeEnv === 'production' ? 'none' : 'lax',
      maxAge: 90 * 24 * 60 * 60 * 1000, // 90 days
    });
  }

  req.anonSessionHash = crypto
    .createHmac('sha256', env.anonSessionSecret)
    .update(rawToken)
    .digest('hex');

  next();
}

module.exports = { ensureAnonSession, ANON_COOKIE_NAME };
