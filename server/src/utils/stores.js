import { v4 as uuidv4 } from 'uuid';

/**
 * In-memory store for download progress
 * In production, use Redis or a database
 */
class DownloadStore {
  constructor() {
    this.downloads = new Map();
  }

  /**
   * Create a new download entry
   */
  create(url, options = {}) {
    const downloadId = uuidv4();
    const entry = {
      downloadId,
      url,
      status: 'pending',
      progress: 0,
      downloaded: 0,
      total: 0,
      startTime: new Date(),
      endTime: null,
      error: null,
      metadata: null,
      format: options.format || 'best',
      outputTemplate: options.outputTemplate || null,
      ...options
    };
    
    this.downloads.set(downloadId, entry);
    return downloadId;
  }

  /**
   * Get download by ID
   */
  get(downloadId) {
    return this.downloads.get(downloadId);
  }

  /**
   * Update download progress
   */
  update(downloadId, updates) {
    const entry = this.downloads.get(downloadId);
    if (entry) {
      Object.assign(entry, updates);
    }
    return entry;
  }

  /**
   * Get all downloads
   */
  getAll() {
    return Array.from(this.downloads.values());
  }

  /**
   * Get downloads by status
   */
  getByStatus(status) {
    return Array.from(this.downloads.values()).filter(d => d.status === status);
  }

  /**
   * Remove download
   */
  remove(downloadId) {
    return this.downloads.delete(downloadId);
  }

  /**
   * Clear old downloads (>24 hours)
   */
  cleanup() {
    const now = new Date();
    const oneDayMs = 24 * 60 * 60 * 1000;
    
    for (const [id, entry] of this.downloads.entries()) {
      if (entry.endTime && now - entry.endTime > oneDayMs) {
        this.downloads.delete(id);
      }
    }
  }
}

export const downloadStore = new DownloadStore();

/**
 * Queue manager for concurrent downloads
 */
class DownloadQueue {
  constructor(maxConcurrent = 5) {
    this.maxConcurrent = maxConcurrent;
    this.queue = [];
    this.active = new Set();
  }

  /**
   * Add task to queue
   */
  async add(task) {
    return new Promise((resolve, reject) => {
      this.queue.push({ task, resolve, reject });
      this.process();
    });
  }

  /**
   * Process queue
   */
  async process() {
    while (this.queue.length > 0 && this.active.size < this.maxConcurrent) {
      const { task, resolve, reject } = this.queue.shift();
      
      try {
        this.active.add(task);
        const result = await task();
        resolve(result);
      } catch (error) {
        reject(error);
      } finally {
        this.active.delete(task);
        this.process();
      }
    }
  }

  /**
   * Get queue size
   */
  size() {
    return this.queue.length + this.active.size;
  }

  /**
   * Clear queue
   */
  clear() {
    this.queue = [];
    this.active.clear();
  }
}

export const downloadQueue = new DownloadQueue(5);

/**
 * Cache store for extractor info and formats
 */
class CacheStore {
  constructor(ttl = 3600000) { // 1 hour default
    this.cache = new Map();
    this.ttl = ttl;
  }

  /**
   * Set cache entry
   */
  set(key, value, ttl = this.ttl) {
    this.cache.set(key, {
      value,
      expiresAt: Date.now() + ttl
    });
  }

  /**
   * Get cache entry
   */
  get(key) {
    const entry = this.cache.get(key);
    
    if (!entry) return null;
    
    if (Date.now() > entry.expiresAt) {
      this.cache.delete(key);
      return null;
    }
    
    return entry.value;
  }

  /**
   * Check if key exists and is valid
   */
  has(key) {
    return this.get(key) !== null;
  }

  /**
   * Delete cache entry
   */
  delete(key) {
    return this.cache.delete(key);
  }

  /**
   * Clear all cache
   */
  clear() {
    this.cache.clear();
  }

  /**
   * Clean expired entries
   */
  cleanup() {
    const now = Date.now();
    for (const [key, entry] of this.cache.entries()) {
      if (now > entry.expiresAt) {
        this.cache.delete(key);
      }
    }
  }
}

export const cacheStore = new CacheStore();

// Clean up stores periodically
setInterval(() => {
  downloadStore.cleanup();
  cacheStore.cleanup();
}, 60 * 60 * 1000); // Every hour
