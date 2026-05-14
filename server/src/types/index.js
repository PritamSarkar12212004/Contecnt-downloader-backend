// Type definitions for TypeScript support (JSDoc comments)

/**
 * @typedef {Object} VideoInfo
 * @property {string} id - Video ID
 * @property {string} title - Video title
 * @property {string} description - Video description
 * @property {string} uploader - Uploader name
 * @property {number} duration - Duration in seconds
 * @property {Array<Object>} formats - Available formats
 * @property {string} thumbnail - Thumbnail URL
 * @property {number} view_count - View count
 * @property {string} upload_date - Upload date
 */

/**
 * @typedef {Object} DownloadRequest
 * @property {string} url - URL to download
 * @property {string} [format] - Format string (e.g., "best")
 * @property {string} [outputTemplate] - Output filename template
 * @property {Object} [options] - Additional yt-dlp options
 */

/**
 * @typedef {Object} DownloadProgress
 * @property {string} downloadId - Unique download ID
 * @property {string} url - Download URL
 * @property {string} status - Current status
 * @property {number} progress - Progress percentage (0-100)
 * @property {number} downloaded - Downloaded size in bytes
 * @property {number} total - Total size in bytes
 * @property {string} [error] - Error message if failed
 * @property {Object} [metadata] - Video metadata
 */

/**
 * @typedef {Object} ApiResponse
 * @property {boolean} success - Whether request was successful
 * @property {*} data - Response data
 * @property {string} [message] - Response message
 * @property {string} [error] - Error message
 */

/**
 * @typedef {Object} ExtractorInfo
 * @property {string} name - Extractor name
 * @property {string} [description] - Extractor description
 * @property {Array<string>} [urls] - Supported URL patterns
 * @property {boolean} working - Whether extractor is working
 */

export {};
