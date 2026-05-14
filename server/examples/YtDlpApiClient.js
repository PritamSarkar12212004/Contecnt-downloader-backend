/**
 * Example plain JavaScript API client
 */

class YtDlpApiClient {
  constructor(baseUrl = 'http://localhost:3000/api') {
    this.baseUrl = baseUrl;
  }

  /**
   * Make API request
   */
  async request(endpoint, options = {}) {
    const url = `${this.baseUrl}${endpoint}`;
    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers
      },
      ...options
    };

    const response = await fetch(url, config);

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'API Error');
    }

    return response.json();
  }

  // === Downloads ===

  /**
   * Start a download
   */
  async startDownload(url, format = 'best', options = {}) {
    return this.request('/download', {
      method: 'POST',
      body: JSON.stringify({ url, format, ...options })
    });
  }

  /**
   * Get download status
   */
  async getDownloadStatus(downloadId) {
    return this.request(`/download/${downloadId}`);
  }

  /**
   * List all downloads
   */
  async listDownloads(status = null) {
    const params = status ? `?status=${status}` : '';
    return this.request(`/download${params}`);
  }

  /**
   * Cancel a download
   */
  async cancelDownload(downloadId) {
    return this.request(`/download/${downloadId}`, { method: 'DELETE' });
  }

  /**
   * Clear download history
   */
  async clearDownloadHistory(daysOld = 1) {
    return this.request('/download/history/clear', {
      method: 'POST',
      body: JSON.stringify({ daysOld })
    });
  }

  // === Video Info ===

  /**
   * Get video information
   */
  async getVideoInfo(url) {
    return this.request(`/info?url=${encodeURIComponent(url)}`);
  }

  /**
   * Get available formats
   */
  async getFormats(url) {
    return this.request(`/info/formats?url=${encodeURIComponent(url)}`);
  }

  /**
   * Search videos
   */
  async searchVideos(query) {
    return this.request(`/info/search?query=${encodeURIComponent(query)}`);
  }

  // === Extractors ===

  /**
   * List all extractors
   */
  async listExtractors(page = 1, limit = 50) {
    return this.request(`/extractors?page=${page}&limit=${limit}`);
  }

  /**
   * Search extractors
   */
  async searchExtractors(query) {
    return this.request(`/extractors/search?query=${encodeURIComponent(query)}`);
  }

  /**
   * Get extractor details
   */
  async getExtractorInfo(name) {
    return this.request(`/extractors/${name}`);
  }

  // === Playlists ===

  /**
   * Get playlist information
   */
  async getPlaylistInfo(url) {
    return this.request(`/playlist?url=${encodeURIComponent(url)}`);
  }

  /**
   * Download playlist
   */
  async downloadPlaylist(url, format = 'best', playlistItems = null) {
    return this.request('/playlist', {
      method: 'POST',
      body: JSON.stringify({ url, format, playlistItems })
    });
  }

  // === System ===

  /**
   * Health check
   */
  async health() {
    return this.request('/health');
  }

  /**
   * Get server status
   */
  async getStatus() {
    return this.request('/status');
  }

  /**
   * Get server capabilities
   */
  async getCapabilities() {
    return this.request('/capabilities');
  }
}

// Export for use
export default YtDlpApiClient;

/**
 * Example usage:
 *
 * const client = new YtDlpApiClient('http://localhost:3000/api');
 *
 * // Start a download
 * const { data } = await client.startDownload(
 *   'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
 *   'best'
 * );
 * const downloadId = data.downloadId;
 *
 * // Check status
 * const status = await client.getDownloadStatus(downloadId);
 * console.log(status.data.progress); // 0-100
 *
 * // Get video info
 * const info = await client.getVideoInfo('https://www.youtube.com/watch?v=dQw4w9WgXcQ');
 * console.log(info.data.title);
 *
 * // List extractors
 * const extractors = await client.listExtractors(1, 20);
 * console.log(extractors.data.total); // Total extractors
 */
