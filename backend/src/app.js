const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const hpp = require('hpp');
const env = require('./config/env');
const { apiLimiter } = require('./middleware/rateLimiter');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');
const { stripNoSqlOperators } = require('./utils/sanitize');
const confessionRoutes = require('./routes/confessionRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();

// Trust first proxy (Render / Vercel / reverse proxies) for rate limiting & secure cookies
app.set('trust proxy', 1);
app.disable('x-powered-by');

// Security headers
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);

const MOBILE_APP_ORIGINS = ['https://localhost', 'capacitor://localhost', 'http://localhost'];

function isAllowedOrigin(origin) {
  return !origin || env.clientUrls.includes(origin) || MOBILE_APP_ORIGINS.includes(origin);
}

// Strict CORS configuration
app.use(
  cors({
    origin(origin, callback) {
      if (isAllowedOrigin(origin)) {
        return callback(null, true);
      }
      return callback(new Error('Not allowed by CORS'));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'X-Requested-With'],
  })
);

// Body parsers & cookie parser
app.use(express.json({ limit: '32kb' }));
app.use(express.urlencoded({ extended: false, limit: '32kb' }));
app.use(cookieParser());
app.use(hpp());

// NoSQL injection operator sanitization
app.use((req, _res, next) => {
  if (req.body && typeof req.body === 'object') {
    req.body = stripNoSqlOperators(req.body);
  }
  if (req.query && typeof req.query === 'object') {
    req.query = stripNoSqlOperators(req.query);
  }
  if (req.params && typeof req.params === 'object') {
    req.params = stripNoSqlOperators(req.params);
  }
  next();
});

// Origin check for state-changing requests (CSRF defense-in-depth)
app.use((req, res, next) => {
  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
    const origin = req.headers.origin;
    if (origin && !isAllowedOrigin(origin)) {
      return res.status(403).json({ message: 'Forbidden origin.' });
    }
  }
  next();
});

// Global API rate limiter
app.use('/api', apiLimiter);

// Health check & root info
app.get('/', (_req, res) => {
  res.json({ status: 'ok', service: 'UNSAID - GECWC API', health: '/api/health' });
});

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'UNSAID - GECWC API' });
});

// Routes
app.use('/api/confessions', confessionRoutes);
app.use('/api/admin', adminRoutes);

// 404 & global error handler
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
