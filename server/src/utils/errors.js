import { ERROR_TYPES, HTTP_STATUS } from '../constants/index.js';

/**
 * Custom API Error class
 */
export class ApiError extends Error {
  constructor(message, statusCode = 500, errorType = ERROR_TYPES.INTERNAL_ERROR) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.errorType = errorType;
  }

  toJSON() {
    return {
      success: false,
      error: this.message,
      errorType: this.errorType,
      statusCode: this.statusCode
    };
  }
}

/**
 * Validation Error
 */
export class ValidationError extends ApiError {
  constructor(message, details = null) {
    super(message, HTTP_STATUS.BAD_REQUEST, ERROR_TYPES.VALIDATION_ERROR);
    this.details = details;
  }

  toJSON() {
    return {
      ...super.toJSON(),
      details: this.details
    };
  }
}

/**
 * Not Found Error
 */
export class NotFoundError extends ApiError {
  constructor(message = 'Resource not found') {
    super(message, HTTP_STATUS.NOT_FOUND, ERROR_TYPES.NOT_FOUND);
  }
}

/**
 * Unauthorized Error
 */
export class UnauthorizedError extends ApiError {
  constructor(message = 'Unauthorized access') {
    super(message, HTTP_STATUS.UNAUTHORIZED, ERROR_TYPES.UNAUTHORIZED);
  }
}

/**
 * Download Error
 */
export class DownloadError extends ApiError {
  constructor(message, details = null) {
    super(message, HTTP_STATUS.BAD_REQUEST, ERROR_TYPES.DOWNLOAD_FAILED);
    this.details = details;
  }
}

/**
 * YT-DLP Error
 */
export class YtDlpError extends ApiError {
  constructor(message, details = null) {
    super(message, HTTP_STATUS.INTERNAL_SERVER_ERROR, ERROR_TYPES.YT_DLP_NOT_FOUND);
    this.details = details;
  }
}

/**
 * Handle async errors
 */
export const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};
