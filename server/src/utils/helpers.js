/**
 * API Response Helper
 */
export const sendSuccess = (res, data, message = 'Success', statusCode = 200) => {
  res.status(statusCode).json({
    success: true,
    message,
    data
  });
};

/**
 * API Error Response Helper
 */
export const sendError = (res, error, statusCode = 500) => {
  if (error instanceof Error && error.toJSON) {
    res.status(error.statusCode || statusCode).json(error.toJSON());
  } else {
    res.status(statusCode).json({
      success: false,
      error: error.message || 'Internal Server Error',
      errorType: 'INTERNAL_ERROR'
    });
  }
};

/**
 * Paginate results
 */
export const paginate = (page = 1, limit = 10) => {
  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));
  
  return {
    page: pageNum,
    limit: limitNum,
    skip: (pageNum - 1) * limitNum
  };
};

/**
 * Format bytes to human readable
 */
export const formatBytes = (bytes, decimals = 2) => {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
};

/**
 * Validate URL format
 */
export const isValidUrl = (url) => {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
};

/**
 * Clean command output
 */
export const cleanOutput = (output) => {
  return output
    .trim()
    .split('\n')
    .filter(line => line.trim().length > 0);
};

/**
 * Parse yt-dlp JSON output
 */
export const parseYtDlpJson = (jsonOutput) => {
  try {
    return typeof jsonOutput === 'string' ? JSON.parse(jsonOutput) : jsonOutput;
  } catch (error) {
    throw new Error('Failed to parse yt-dlp output');
  }
};

/**
 * Build yt-dlp command arguments
 */
export const buildYtDlpArgs = (url, options = {}) => {
  const args = [url];
  
  // Add format if specified
  if (options.format) {
    args.push('-f', options.format);
  }
  
  // Add output template if specified
  if (options.outputTemplate) {
    args.push('-o', options.outputTemplate);
  }
  
  // Add JSON output for metadata
  if (options.jsonOutput) {
    args.push('-j');
  }
  
  // Add custom args
  if (options.customArgs && Array.isArray(options.customArgs)) {
    args.push(...options.customArgs);
  }
  
  return args;
};

/**
 * Extract error details from yt-dlp stderr
 */
export const extractErrorDetails = (stderr) => {
  const lines = stderr.split('\n').filter(l => l.trim());
  const errors = lines.filter(l => 
    l.toLowerCase().includes('error') || 
    l.toLowerCase().includes('failed') ||
    l.toLowerCase().includes('unsupported')
  );
  
  return errors.length > 0 ? errors.join('; ') : stderr;
};
