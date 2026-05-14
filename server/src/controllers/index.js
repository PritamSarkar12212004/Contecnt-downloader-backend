import { sendSuccess, sendError, isValidUrl } from '../utils/helpers.js';
import { 
  ValidationError, 
  asyncHandler, 
  DownloadError 
} from '../utils/errors.js';
import ytDlpService from '../services/ytDlpService.js';
import { downloadStore, downloadQueue } from '../utils/stores.js';

/**
 * Download Controller
 */
export class DownloadController {
  /**
   * Initiate a download
   */
  static startDownload = asyncHandler(async (req, res) => {
    const { url, format, outputTemplate, customArgs } = req.body;

    // Validate URL
    if (!url || !isValidUrl(url)) {
      throw new ValidationError('Valid URL is required');
    }

    // Create download entry
    const downloadId = downloadStore.create(url, {
      format: format || 'best',
      outputTemplate: outputTemplate || '%(title)s.%(ext)s',
      customArgs: customArgs || []
    });

    // Queue the download
    downloadQueue.add(async () => {
      try {
        await ytDlpService.startDownload(downloadId, url, {
          format,
          outputTemplate,
          customArgs
        });
      } catch (error) {
        downloadStore.update(downloadId, {
          status: 'failed',
          error: error.message,
          endTime: new Date()
        });
      }
    });

    const downloadEntry = downloadStore.get(downloadId);

    sendSuccess(res, {
      downloadId,
      status: downloadEntry.status,
      url,
      message: 'Download queued'
    }, 'Download started', 202);
  });

  /**
   * Get download status
   */
  static getStatus = asyncHandler(async (req, res) => {
    const { downloadId } = req.params;

    const download = downloadStore.get(downloadId);
    if (!download) {
      throw new DownloadError('Download not found');
    }

    sendSuccess(res, download);
  });

  /**
   * Cancel a download
   */
  static cancel = asyncHandler(async (req, res) => {
    const { downloadId } = req.params;

    const result = await ytDlpService.cancelDownload(downloadId);
    sendSuccess(res, result);
  });

  /**
   * Get all downloads
   */
  static getAll = asyncHandler(async (req, res) => {
    const { status } = req.body;

    let downloads;
    if (status) {
      downloads = downloadStore.getByStatus(status);
    } else {
      downloads = downloadStore.getAll();
    }

    sendSuccess(res, {
      total: downloads.length,
      downloads
    });
  });

  /**
   * Clear download history
   */
  static clearHistory = asyncHandler(async (req, res) => {
    const { daysOld = 1 } = req.body;

    const now = new Date();
    const threshold = daysOld * 24 * 60 * 60 * 1000;

    let cleared = 0;
    const allDownloads = downloadStore.getAll();

    allDownloads.forEach(download => {
      if (download.endTime && now - download.endTime > threshold) {
        downloadStore.remove(download.downloadId);
        cleared++;
      }
    });

    sendSuccess(res, {
      message: `Cleared ${cleared} old downloads`,
      cleared
    });
  });
}

/**
 * Info Controller
 */
export class InfoController {
  /**
   * Get video information
   */
  static getInfo = asyncHandler(async (req, res) => {
    const { url } = req.body;

    if (!url || !isValidUrl(url)) {
      throw new ValidationError('Valid URL is required');
    }

    const info = await ytDlpService.getVideoInfo(url);

    sendSuccess(res, {
      id: info.id,
      title: info.title,
      description: info.description,
      uploader: info.uploader,
      duration: info.duration,
      uploadDate: info.upload_date,
      thumbnail: info.thumbnail,
      viewCount: info.view_count,
      likeCount: info.like_count,
      commentCount: info.comment_count,
      isLive: info.is_live,
      availability: info.availability,
      url: info.webpage_url,
      formatsCount: (info.formats || []).length
    });
  });

  /**
   * Get available formats
   */
  static getFormats = asyncHandler(async (req, res) => {
    const { url } = req.body;

    if (!url || !isValidUrl(url)) {
      throw new ValidationError('Valid URL is required');
    }

    const formats = await ytDlpService.getFormats(url);
    sendSuccess(res, formats);
  });

  /**
   * Search information (dummy implementation)
   */
  static search = asyncHandler(async (req, res) => {
    const { query } = req.body;

    if (!query || query.trim().length < 2) {
      throw new ValidationError('Search query must be at least 2 characters');
    }

    sendSuccess(res, {
      results: [],
      message: 'Search functionality requires YouTube Data API key'
    });
  });
}

/**
 * Extractor Controller
 */
export class ExtractorController {
  /**
   * Get all extractors
   */
  static getAll = asyncHandler(async (req, res) => {
    const { page = 1, limit = 50 } = req.body;

    const extractors = await ytDlpService.getExtractors();

    const pageNum = Math.max(1, parseInt(page, 10));
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10)));
    const start = (pageNum - 1) * limitNum;
    const end = start + limitNum;

    const paginated = extractors.slice(start, end);

    sendSuccess(res, {
      total: extractors.length,
      page: pageNum,
      limit: limitNum,
      extractors: paginated
    });
  });

  /**
   * Get extractor details
   */
  static getDetail = asyncHandler(async (req, res) => {
    const { name } = req.params;

    const info = await ytDlpService.getExtractorInfo(name);
    sendSuccess(res, info);
  });

  /**
   * Search extractors
   */
  static search = asyncHandler(async (req, res) => {
    const { query } = req.body;

    if (!query || query.trim().length < 1) {
      throw new ValidationError('Search query is required');
    }

    const results = await ytDlpService.searchExtractors(query);
    sendSuccess(res, {
      query,
      total: results.length,
      extractors: results
    });
  });
}

/**
 * System Controller
 */
export class SystemController {
  /**
   * Health check
   */
  static health = asyncHandler(async (req, res) => {
    try {
      const ytDlpStatus = await ytDlpService.isAvailable();
      
      sendSuccess(res, {
        status: 'ok',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        ytDlp: ytDlpStatus
      });
    } catch (error) {
      res.status(503).json({
        success: false,
        status: 'unhealthy',
        error: error.message
      });
    }
  });

  /**
   * Get server status
   */
  static status = asyncHandler(async (req, res) => {
    const capabilities = await ytDlpService.getCapabilities();
    const downloads = downloadStore.getAll();
    const queueSize = downloadQueue.size();

    sendSuccess(res, {
      server: {
        uptime: process.uptime(),
        memoryUsage: process.memoryUsage(),
        timestamp: new Date().toISOString()
      },
      ytDlp: capabilities,
      downloads: {
        total: downloads.length,
        pending: downloads.filter(d => d.status === 'pending').length,
        downloading: downloads.filter(d => d.status === 'downloading').length,
        completed: downloads.filter(d => d.status === 'completed').length,
        failed: downloads.filter(d => d.status === 'failed').length
      },
      queue: {
        size: queueSize,
        maxConcurrent: 5
      }
    });
  });

  /**
   * Get capabilities
   */
  static capabilities = asyncHandler(async (req, res) => {
    const capabilities = await ytDlpService.getCapabilities();
    sendSuccess(res, capabilities);
  });
}

/**
 * Playlist Controller
 */
export class PlaylistController {
  /**
   * Get playlist information
   */
  static getInfo = asyncHandler(async (req, res) => {
    const { url } = req.body;

    if (!url || !isValidUrl(url)) {
      throw new ValidationError('Valid playlist URL is required');
    }

    const info = await ytDlpService.getVideoInfo(url);

    // Check if it's a playlist
    if (!info._type || info._type !== 'playlist') {
      throw new ValidationError('URL does not appear to be a playlist');
    }

    sendSuccess(res, {
      id: info.id,
      title: info.title,
      description: info.description,
      uploader: info.uploader,
      entryCount: info.entries?.length || 0,
      entries: (info.entries || []).slice(0, 20).map(e => ({
        id: e.id,
        title: e.title,
        duration: e.duration,
        thumbnail: e.thumbnail
      }))
    });
  });

  /**
   * Download playlist
   */
  static download = asyncHandler(async (req, res) => {
    const { url, format, playlistItems } = req.body;

    if (!url || !isValidUrl(url)) {
      throw new ValidationError('Valid playlist URL is required');
    }

    const downloadId = downloadStore.create(url, {
      format: format || 'best',
      type: 'playlist',
      playlistItems: playlistItems || null
    });

    downloadQueue.add(async () => {
      const customArgs = ['--yes-playlist'];
      if (playlistItems) {
        customArgs.push('--playlist-items', playlistItems);
      }

      await ytDlpService.startDownload(downloadId, url, {
        format,
        customArgs
      });
    });

    sendSuccess(res, {
      downloadId,
      message: 'Playlist download queued'
    }, 'Playlist download initiated', 202);
  });
}
