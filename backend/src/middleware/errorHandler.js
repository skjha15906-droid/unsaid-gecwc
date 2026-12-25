const env = require('../config/env');

function notFoundHandler(req, res) {
  res.status(404).json({ message: 'Resource not found.' });
}

function errorHandler(err, req, res, _next) {
  if (env.nodeEnv !== 'production') {
    console.error('[Error]', err.message);
  }

  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Invalid JSON payload.' });
  }

  if (err.name === 'ValidationError') {
    return res.status(400).json({ message: 'Invalid input data.' });
  }

  const status = err.statusCode || 500;
  const message = status < 500 ? err.message : 'An unexpected server error occurred.';
  res.status(status).json({ message });
}

module.exports = { notFoundHandler, errorHandler };
