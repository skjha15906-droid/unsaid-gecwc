const crypto = require('crypto');
const env = require('../config/env');

const CAPTCHA_TTL_MS = 10 * 60 * 1000; // 10 minutes
const usedChallenges = new Map();

function cleanupExpired() {
  const now = Date.now();
  for (const [id, exp] of usedChallenges.entries()) {
    if (exp < now) usedChallenges.delete(id);
  }
}

function signChallenge(challengeId, answer, expiresAt) {
  return crypto
    .createHmac('sha256', env.anonSessionSecret)
    .update(`${challengeId}:${answer}:${expiresAt}`)
    .digest('hex');
}

function createCaptchaChallenge() {
  cleanupExpired();
  const a = crypto.randomInt(2, 19);
  const b = crypto.randomInt(1, 15);
  const useAdd = crypto.randomInt(0, 2) === 0;
  const question = useAdd ? `What is ${a} + ${b}?` : `What is ${a + b} - ${b}?`;
  const answer = useAdd ? String(a + b) : String(a);

  const challengeId = crypto.randomBytes(8).toString('hex');
  const expiresAt = Date.now() + CAPTCHA_TTL_MS;
  const sig = signChallenge(challengeId, answer, expiresAt);
  const token = Buffer.from(`${challengeId}.${expiresAt}.${sig}`).toString('base64url');

  return { question, token, expiresAt };
}

function verifyCaptchaChallenge(token, userAnswer) {
  if (!token || typeof token !== 'string' || !userAnswer) {
    return false;
  }
  let decoded;
  try {
    decoded = Buffer.from(token, 'base64url').toString('utf8');
  } catch {
    return false;
  }
  const parts = decoded.split('.');
  if (parts.length !== 3) return false;

  const [challengeId, expiresAtStr, sig] = parts;
  const expiresAt = Number(expiresAtStr);
  if (!Number.isFinite(expiresAt) || Date.now() > expiresAt) {
    return false;
  }
  if (usedChallenges.has(challengeId)) {
    return false;
  }

  const normalizedAnswer = String(userAnswer).trim();
  const expectedSig = signChallenge(challengeId, normalizedAnswer, expiresAt);

  const sigBuf = Buffer.from(sig, 'utf8');
  const expBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expBuf.length) return false;

  if (!crypto.timingSafeEqual(sigBuf, expBuf)) {
    return false;
  }

  usedChallenges.set(challengeId, expiresAt);
  return true;
}

module.exports = { createCaptchaChallenge, verifyCaptchaChallenge };
