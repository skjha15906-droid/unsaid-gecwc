/**
 * Sanitizes user text input against XSS and control characters
 * while preserving normal punctuation and newlines.
 */
function sanitizeText(input) {
  if (typeof input !== 'string') return '';
  return input
    .replace(/\r\n/g, '\n')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/<[^>]*>/g, '') // Strip HTML tags
    .trim();
}

/**
 * Recursively strips keys starting with '$' or containing '.'
 * to prevent NoSQL operator injection.
 */
function stripNoSqlOperators(obj) {
  if (Array.isArray(obj)) {
    return obj.map(stripNoSqlOperators);
  }
  if (obj !== null && typeof obj === 'object') {
    const clean = {};
    for (const [key, value] of Object.entries(obj)) {
      if (key.startsWith('$') || key.includes('.')) {
        continue;
      }
      clean[key] = stripNoSqlOperators(value);
    }
    return clean;
  }
  return obj;
}

module.exports = { sanitizeText, stripNoSqlOperators };
