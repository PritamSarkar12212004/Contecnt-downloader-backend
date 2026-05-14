import { sendError } from '../utils/helpers.js';
import { ApiError } from '../utils/errors.js';

/**
 * Global error handling middleware
 */
export const errorHandler = (err, req, res, next) => {
  console.error('[ERROR]', {
    name: err.name,
    message: err.message,
    stack: err.stack,
    url: req.originalUrl,
    method: req.method
  });

  if (err instanceof ApiError) {
    return sendError(res, err, err.statusCode);
  }

  sendError(res, {
    message: 'Internal Server Error',
    error: err.message
  }, 500);
};

/**
 * 404 Not Found middleware
 */
export const notFoundHandler = (req, res, next) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint not found',
    path: req.originalUrl,
    method: req.method
  });
};

/**
 * Request logging middleware (in addition to Morgan)
 */
export const requestLogger = (req, res, next) => {
  const startTime = Date.now();
  
  res.on('finish', () => {
    const duration = Date.now() - startTime;
    console.log(`[${req.method}] ${req.originalUrl} - ${res.statusCode} - ${duration}ms`);
  });
  
  next();
};

/**
 * Validation middleware factory
 */
export const validate = (schema) => (req, res, next) => {
  const { error, value } = schema.validate(req.body, { 
    abortEarly: false,
    stripUnknown: true 
  });

  if (error) {
    const messages = error.details.map(detail => ({
      field: detail.path.join('.'),
      message: detail.message
    }));
    
    return res.status(400).json({
      success: false,
      error: 'Validation failed',
      details: messages
    });
  }

  req.validatedData = value;
  next();
};

/**
 * Rate limiting middleware (basic implementation)
 */
export const rateLimiter = (windowMs = 60000, maxRequests = 100) => {
  const requests = new Map();

  return (req, res, next) => {
    const key = req.ip || req.connection.remoteAddress;
    const now = Date.now();

    if (!requests.has(key)) {
      requests.set(key, []);
    }

    const userRequests = requests.get(key).filter(time => now - time < windowMs);
    requests.set(key, userRequests);

    if (userRequests.length >= maxRequests) {
      return res.status(429).json({
        success: false,
        error: 'Too many requests. Please try again later.'
      });
    }

    userRequests.push(now);
    res.set('X-RateLimit-Limit', maxRequests);
    res.set('X-RateLimit-Remaining', maxRequests - userRequests.length);

    next();
  };
};

/**
 * Authentication middleware (basic example)
 */
export const authenticate = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];

  if (!token && process.env.NODE_ENV === 'production') {
    return res.status(401).json({
      success: false,
      error: 'Missing authorization token'
    });
  }

  // Add user to request (implement your auth logic here)
  req.user = { id: 'user', role: 'admin' };
  next();
};

/**
 * Request sanitizer
 */
export const sanitizeInput = (req, res, next) => {
  // Basic sanitization of string inputs
  const sanitize = (obj) => {
    if (typeof obj === 'string') {
      return obj.trim();
    } else if (typeof obj === 'object' && obj !== null) {
      return Object.fromEntries(
        Object.entries(obj).map(([key, value]) => [key, sanitize(value)])
      );
    }
    return obj;
  };

  req.body = sanitize(req.body);
  req.query = sanitize(req.query);
  next();
};
