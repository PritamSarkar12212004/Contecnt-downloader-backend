/**
 * Example React hooks for yt-dlp API integration
 * Copy and customize for your needs
 */

import { useState, useCallback, useEffect } from 'react';

const API_BASE = 'http://localhost:3000/api';

/**
 * Hook for managing downloads
 */
export function useDownloader() {
  const [downloads, setDownloads] = useState(new Map());
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  // Start a download
  const startDownload = useCallback(async (url, format = 'best', options = {}) => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_BASE}/download`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url,
          format,
          ...options
        })
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error);
      }

      const data = await response.json();
      const { downloadId } = data.data;

      setDownloads(prev => new Map(prev).set(downloadId, {
        id: downloadId,
        url,
        status: 'pending',
        progress: 0
      }));

      return downloadId;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Get download status
  const getStatus = useCallback(async (downloadId) => {
    try {
      const response = await fetch(`${API_BASE}/download/${downloadId}`);
      const data = await response.json();

      if (data.success) {
        setDownloads(prev => new Map(prev).set(downloadId, data.data));
        return data.data;
      }
    } catch (err) {
      setError(err.message);
    }
  }, []);

  // Cancel download
  const cancelDownload = useCallback(async (downloadId) => {
    try {
      const response = await fetch(`${API_BASE}/download/${downloadId}`, {
        method: 'DELETE'
      });

      if (!response.ok) throw new Error('Failed to cancel');

      setDownloads(prev => {
        const newMap = new Map(prev);
        newMap.delete(downloadId);
        return newMap;
      });
    } catch (err) {
      setError(err.message);
    }
  }, []);

  // Poll for status updates
  useEffect(() => {
    const activeDownloads = Array.from(downloads.entries())
      .filter(([, d]) => d.status === 'pending' || d.status === 'downloading');

    if (activeDownloads.length === 0) return;

    const interval = setInterval(() => {
      activeDownloads.forEach(([id]) => {
        getStatus(id);
      });
    }, 2000);

    return () => clearInterval(interval);
  }, [downloads, getStatus]);

  return {
    downloads: Array.from(downloads.values()),
    startDownload,
    getStatus,
    cancelDownload,
    error,
    loading
  };
}

/**
 * Hook for video info
 */
export function useVideoInfo() {
  const [info, setInfo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchInfo = useCallback(async (url) => {
    if (!url) return;

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_BASE}/info?url=${encodeURIComponent(url)}`);
      const data = await response.json();

      if (data.success) {
        setInfo(data.data);
      } else {
        throw new Error(data.error);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  return { info, loading, error, fetchInfo };
}

/**
 * Hook for format selection
 */
export function useFormats() {
  const [formats, setFormats] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchFormats = useCallback(async (url) => {
    if (!url) return;

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_BASE}/info/formats?url=${encodeURIComponent(url)}`);
      const data = await response.json();

      if (data.success) {
        setFormats(data.data.formats || []);
      } else {
        throw new Error(data.error);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  return { formats, loading, error, fetchFormats };
}

/**
 * Hook for extractors
 */
export function useExtractors() {
  const [extractors, setExtractors] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchExtractors = useCallback(async (page = 1, limit = 50) => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(
        `${API_BASE}/extractors?page=${page}&limit=${limit}`
      );
      const data = await response.json();

      if (data.success) {
        setExtractors(data.data.extractors);
        setTotal(data.data.total);
      } else {
        throw new Error(data.error);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  const search = useCallback(async (query) => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(
        `${API_BASE}/extractors/search?query=${encodeURIComponent(query)}`
      );
      const data = await response.json();

      if (data.success) {
        setExtractors(data.data.extractors);
        setTotal(data.data.total);
      } else {
        throw new Error(data.error);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  return { extractors, total, loading, error, fetchExtractors, search };
}

/**
 * Hook for server status
 */
export function useServerStatus() {
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchStatus = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_BASE}/status`);
      const data = await response.json();

      if (data.success) {
        setStatus(data.data);
      } else {
        throw new Error(data.error);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  return { status, loading, error, fetchStatus };
}

export default {
  useDownloader,
  useVideoInfo,
  useFormats,
  useExtractors,
  useServerStatus
};
