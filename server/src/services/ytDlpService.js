import { execSync, exec } from 'child_process';
import { promisify } from 'util';
import config from '../config/environment.js';
import { YtDlpError, DownloadError } from '../utils/errors.js';
import { 
  buildYtDlpArgs, 
  extractErrorDetails, 
  parseYtDlpJson 
} from '../utils/helpers.js';
import { cacheStore, downloadStore } from '../utils/stores.js';

const execAsync = promisify(exec);

/**
 * YT-DLP Service
 * Handles all interactions with yt-dlp CLI
 */
class YtDlpService {
  constructor() {
    this.ytDlpPath = config.ytDlpPath;
  }

  /**
   * Check if yt-dlp is installed and accessible
   */
  async isAvailable() {
    try {
      const { stdout } = await execAsync(`${this.ytDlpPath} --version`);
      return { available: true, version: stdout.trim() };
    } catch (error) {
      throw new YtDlpError('yt-dlp is not installed or not in PATH', {
        suggestion: 'Please install yt-dlp: pip install yt-dlp'
      });
    }
  }

  /**
   * Get video information without downloading
   */
  async getVideoInfo(url, options = {}) {
    const cacheKey = `info:${url}:${JSON.stringify(options)}`;
    
    // Check cache
    const cached = cacheStore.get(cacheKey);
    if (cached) return cached;

    try {
      const args = [
        url,
        '-j', // JSON output
        '--no-warnings',
        '-R', '0' // No retries for faster response
      ];

      if (options.format) {
        args.push('-f', options.format);
      }

      const command = `${this.ytDlpPath} ${args.join(' ')}`;
      const { stdout, stderr } = await execAsync(command, { timeout: config.requestTimeout });

      if (stderr && stderr.includes('ERROR')) {
        throw new Error(extractErrorDetails(stderr));
      }

      const info = parseYtDlpJson(stdout);

      // Cache the result
      cacheStore.set(cacheKey, info, 3600000); // 1 hour

      return info;
    } catch (error) {
      throw new YtDlpError(
        `Failed to fetch video info: ${error.message}`,
        { url, originalError: error.message }
      );
    }
  }

  /**
   * Get available formats for a URL
   */
  async getFormats(url) {
    const cacheKey = `formats:${url}`;
    
    const cached = cacheStore.get(cacheKey);
    if (cached) return cached;

    try {
      const info = await this.getVideoInfo(url);
      const formats = info.formats || [];

      // Simplify and categorize formats
      const mappedFormats = formats
        .filter(f => f.vcodec !== 'none' || f.acodec !== 'none')
        .map(f => {
          let type = 'unknown';
          let quality = 'unknown';

          if (f.vcodec === 'none' && f.acodec !== 'none') {
            type = 'audioOnly';
            if (f.format && f.format.includes('(low)')) quality = 'low';
            else if (f.format && f.format.includes('(medium)')) quality = 'medium';
            else if (f.format && f.format.includes('(high)')) quality = 'high';
            else quality = f.abr ? `${Math.round(f.abr)}kbps` : 'audio';
          } else if (f.vcodec !== 'none' && f.acodec === 'none') {
            type = 'videoOnly';
            quality = f.height ? `${f.height}p` : 'video';
          } else if (f.vcodec !== 'none' && f.acodec !== 'none') {
            type = 'videoWithAudio';
            quality = f.height ? `${f.height}p` : 'video';
          }

          return {
            formatId: f.format_id,
            type: type,
            quality: quality,
            ext: f.ext,
            size: f.filesize || f.filesize_approx || null,
            url: f.url || null
          };
        });

      const result = {
        videoId: info.id,
        title: info.title,
        formats: {
          audioOnly: mappedFormats.filter(f => f.type === 'audioOnly').sort((a, b) => parseInt(b.quality) - parseInt(a.quality) || 0),
          videoOnly: mappedFormats.filter(f => f.type === 'videoOnly').sort((a, b) => parseInt(b.quality) - parseInt(a.quality) || 0),
          videoWithAudio: mappedFormats.filter(f => f.type === 'videoWithAudio').sort((a, b) => parseInt(b.quality) - parseInt(a.quality) || 0)
        }
      };

      cacheStore.set(cacheKey, result, 3600000);
      return result;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get list of all extractors
   */
  async getExtractors() {
    const cacheKey = 'extractors:list';
    
    const cached = cacheStore.get(cacheKey);
    if (cached) return cached;

    try {
      const { stdout } = await execAsync(`${this.ytDlpPath} --list-extractors`);
      const extractors = stdout
        .trim()
        .split('\n')
        .filter(line => line.trim().length > 0)
        .map(name => ({ name: name.trim(), working: true }));

      cacheStore.set(cacheKey, extractors, 86400000); // 24 hours
      return extractors;
    } catch (error) {
      throw new YtDlpError('Failed to get extractors list', {
        originalError: error.message
      });
    }
  }

  /**
   * Search for a specific extractor
   */
  async searchExtractors(query) {
    try {
      const extractors = await this.getExtractors();
      const lowerQuery = query.toLowerCase();
      
      return extractors.filter(e => 
        e.name.toLowerCase().includes(lowerQuery)
      );
    } catch (error) {
      throw error;
    }
  }

  /**
   * Start a download
   */
  async startDownload(downloadId, url, options = {}) {
    const downloadEntry = downloadStore.get(downloadId);
    if (!downloadEntry) {
      throw new DownloadError('Download not found');
    }

    try {
      downloadStore.update(downloadId, { status: 'downloading' });

      const args = buildYtDlpArgs(url, {
        format: options.format || 'best',
        outputTemplate: options.outputTemplate || '%(title)s.%(ext)s',
        jsonOutput: false,
        customArgs: options.customArgs || []
      });

      // Add download directory
      args.push('-o', `${config.downloadDir}/%(title)s.%(ext)s`);

      // Add progress hooks
      args.push('--progress-template', '[download] %(progress.total_bytes_str)s at %(progress._speed_str)s ETA %(progress._eta_str)s');

      const command = `${this.ytDlpPath} ${args.join(' ')}`;

      return new Promise((resolve, reject) => {
        const process = exec(command, { timeout: 3600000 }, (error, stdout, stderr) => {
          if (error) {
            const errorMsg = extractErrorDetails(stderr || error.message);
            downloadStore.update(downloadId, {
              status: 'failed',
              error: errorMsg,
              endTime: new Date()
            });
            reject(new DownloadError(errorMsg));
          } else {
            downloadStore.update(downloadId, {
              status: 'completed',
              progress: 100,
              endTime: new Date()
            });
            resolve({ success: true, output: stdout });
          }
        });

        // Handle progress updates
        if (process.stdout) {
          process.stdout.on('data', (data) => {
            const output = data.toString();
            console.log(`[${downloadId}] ${output}`);
            
            // Parse progress (implement based on yt-dlp output format)
            // This is a simplified version
            if (output.includes('[download]')) {
              downloadStore.update(downloadId, {
                progress: Math.min(99, downloadEntry.progress + 1)
              });
            }
          });
        }

        // Store process reference for cancellation
        downloadEntry.process = process;
      });
    } catch (error) {
      downloadStore.update(downloadId, {
        status: 'failed',
        error: error.message,
        endTime: new Date()
      });
      throw error;
    }
  }

  /**
   * Cancel a download
   */
  async cancelDownload(downloadId) {
    const downloadEntry = downloadStore.get(downloadId);
    if (!downloadEntry) {
      throw new DownloadError('Download not found');
    }

    if (downloadEntry.process) {
      downloadEntry.process.kill();
    }

    downloadStore.update(downloadId, {
      status: 'cancelled',
      endTime: new Date()
    });

    return { success: true, message: 'Download cancelled' };
  }

  /**
   * Get extractor info
   */
  async getExtractorInfo(name) {
    const cacheKey = `extractor:${name}`;
    
    const cached = cacheStore.get(cacheKey);
    if (cached) return cached;

    try {
      const { stdout } = await execAsync(
        `${this.ytDlpPath} --extractor-args "${name}:" --help 2>/dev/null || true`
      );

      const info = {
        name,
        description: `${name} extractor`,
        working: true,
        urls: []
      };

      cacheStore.set(cacheKey, info, 86400000);
      return info;
    } catch (error) {
      throw new YtDlpError(`Failed to get extractor info for ${name}`);
    }
  }

  /**
   * Get yt-dlp capabilities and config
   */
  async getCapabilities() {
    const cacheKey = 'capabilities';
    
    const cached = cacheStore.get(cacheKey);
    if (cached) return cached;

    try {
      const version = await this.isAvailable();
      const extractors = await this.getExtractors();

      const capabilities = {
        version: version.version,
        totalExtractors: extractors.length,
        features: [
          'video-download',
          'audio-extraction',
          'playlist-support',
          'subtitle-download',
          'format-selection',
          'post-processing',
          'authentication',
          'proxy-support'
        ]
      };

      cacheStore.set(cacheKey, capabilities, 3600000);
      return capabilities;
    } catch (error) {
      throw error;
    }
  }
}

export default new YtDlpService();
