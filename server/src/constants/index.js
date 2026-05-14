// API Routes
export const API_ROUTES = {
  // Download routes
  DOWNLOAD: '/api/download',
  DOWNLOAD_STATUS: '/api/download/:downloadId',
  DOWNLOAD_CANCEL: '/api/download/:downloadId/cancel',
  
  // Info routes
  INFO: '/api/info',
  SEARCH: '/api/search',
  FORMATS: '/api/formats',
  
  // Extractor routes
  EXTRACTORS: '/api/extractors',
  EXTRACTOR_DETAIL: '/api/extractors/:name',
  
  // Playlist routes
  PLAYLIST: '/api/playlist',
  PLAYLIST_INFO: '/api/playlist/:id',
  
  // Health & Status
  HEALTH: '/api/health',
  STATUS: '/api/status',
  
  // Conversion routes
  CONVERT: '/api/convert'
};

// HTTP Status Codes
export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  ACCEPTED: 202,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  INTERNAL_SERVER_ERROR: 500,
  SERVICE_UNAVAILABLE: 503
};

// Error Types
export const ERROR_TYPES = {
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  NOT_FOUND: 'NOT_FOUND',
  UNAUTHORIZED: 'UNAUTHORIZED',
  FORBIDDEN: 'FORBIDDEN',
  INVALID_URL: 'INVALID_URL',
  DOWNLOAD_FAILED: 'DOWNLOAD_FAILED',
  EXTRACTION_FAILED: 'EXTRACTION_FAILED',
  YT_DLP_NOT_FOUND: 'YT_DLP_NOT_FOUND',
  INTERNAL_ERROR: 'INTERNAL_ERROR'
};

// Download Status
export const DOWNLOAD_STATUS = {
  PENDING: 'pending',
  DOWNLOADING: 'downloading',
  COMPLETED: 'completed',
  FAILED: 'failed',
  CANCELLED: 'cancelled',
  PAUSED: 'paused'
};
