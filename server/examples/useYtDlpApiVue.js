/**
 * Example Vue 3 Composable for yt-dlp API integration
 */

import { ref, computed } from 'vue';

const API_BASE = 'http://localhost:3000/api';

/**
 * Composable for managing downloads
 */
export function useDownloader() {
  const downloads = ref(new Map());
  const error = ref(null);
  const loading = ref(false);

  const startDownload = async (url, format = 'best', options = {}) => {
    loading.value = true;
    error.value = null;

    try {
      const response = await fetch(`${API_BASE}/download`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url, format, ...options })
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error);
      }

      const data = await response.json();
      const { downloadId } = data.data;

      downloads.value.set(downloadId, {
        id: downloadId,
        url,
        status: 'pending',
        progress: 0
      });

      return downloadId;
    } catch (err) {
      error.value = err.message;
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const getStatus = async (downloadId) => {
    try {
      const response = await fetch(`${API_BASE}/download/${downloadId}`);
      const data = await response.json();

      if (data.success) {
        downloads.value.set(downloadId, data.data);
        return data.data;
      }
    } catch (err) {
      error.value = err.message;
    }
  };

  const cancelDownload = async (downloadId) => {
    try {
      const response = await fetch(`${API_BASE}/download/${downloadId}`, {
        method: 'DELETE'
      });

      if (!response.ok) throw new Error('Failed to cancel');

      downloads.value.delete(downloadId);
    } catch (err) {
      error.value = err.message;
    }
  };

  const downloadsList = computed(() => Array.from(downloads.value.values()));

  return {
    downloads: downloadsList,
    startDownload,
    getStatus,
    cancelDownload,
    error,
    loading
  };
}

/**
 * Composable for video info
 */
export function useVideoInfo() {
  const info = ref(null);
  const loading = ref(false);
  const error = ref(null);

  const fetchInfo = async (url) => {
    if (!url) return;

    loading.value = true;
    error.value = null;

    try {
      const response = await fetch(`${API_BASE}/info?url=${encodeURIComponent(url)}`);
      const data = await response.json();

      if (data.success) {
        info.value = data.data;
      } else {
        throw new Error(data.error);
      }
    } catch (err) {
      error.value = err.message;
    } finally {
      loading.value = false;
    }
  };

  return { info, loading, error, fetchInfo };
}

/**
 * Composable for format selection
 */
export function useFormats() {
  const formats = ref([]);
  const loading = ref(false);
  const error = ref(null);

  const fetchFormats = async (url) => {
    if (!url) return;

    loading.value = true;
    error.value = null;

    try {
      const response = await fetch(`${API_BASE}/info/formats?url=${encodeURIComponent(url)}`);
      const data = await response.json();

      if (data.success) {
        formats.value = data.data.formats || [];
      } else {
        throw new Error(data.error);
      }
    } catch (err) {
      error.value = err.message;
    } finally {
      loading.value = false;
    }
  };

  return { formats, loading, error, fetchFormats };
}

/**
 * Composable for extractors
 */
export function useExtractors() {
  const extractors = ref([]);
  const total = ref(0);
  const loading = ref(false);
  const error = ref(null);

  const fetchExtractors = async (page = 1, limit = 50) => {
    loading.value = true;
    error.value = null;

    try {
      const response = await fetch(
        `${API_BASE}/extractors?page=${page}&limit=${limit}`
      );
      const data = await response.json();

      if (data.success) {
        extractors.value = data.data.extractors;
        total.value = data.data.total;
      } else {
        throw new Error(data.error);
      }
    } catch (err) {
      error.value = err.message;
    } finally {
      loading.value = false;
    }
  };

  const search = async (query) => {
    loading.value = true;
    error.value = null;

    try {
      const response = await fetch(
        `${API_BASE}/extractors/search?query=${encodeURIComponent(query)}`
      );
      const data = await response.json();

      if (data.success) {
        extractors.value = data.data.extractors;
        total.value = data.data.total;
      } else {
        throw new Error(data.error);
      }
    } catch (err) {
      error.value = err.message;
    } finally {
      loading.value = false;
    }
  };

  return { extractors, total, loading, error, fetchExtractors, search };
}

/**
 * Composable for server status
 */
export function useServerStatus() {
  const status = ref(null);
  const loading = ref(false);
  const error = ref(null);

  const fetchStatus = async () => {
    loading.value = true;
    error.value = null;

    try {
      const response = await fetch(`${API_BASE}/status`);
      const data = await response.json();

      if (data.success) {
        status.value = data.data;
      } else {
        throw new Error(data.error);
      }
    } catch (err) {
      error.value = err.message;
    } finally {
      loading.value = false;
    }
  };

  return { status, loading, error, fetchStatus };
}
