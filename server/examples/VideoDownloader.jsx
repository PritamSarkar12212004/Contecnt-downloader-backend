/**
 * Example React component for yt-dlp video downloader
 */

import React, { useState } from 'react';
import { useDownloader, useVideoInfo, useFormats } from './useYtDlpApi.js';

function VideoDownloader() {
  const [videoUrl, setVideoUrl] = useState('');
  const [selectedFormat, setSelectedFormat] = useState('best');
  
  const { downloads, startDownload, cancelDownload, error: dlError } = useDownloader();
  const { info, loading: infoLoading, fetchInfo } = useVideoInfo();
  const { formats, fetchFormats } = useFormats();

  // Handle URL input
  const handleUrlChange = (e) => {
    setVideoUrl(e.target.value);
  };

  // Fetch info when URL is provided
  const handleFetchInfo = async () => {
    if (videoUrl) {
      await fetchInfo(videoUrl);
      await fetchFormats(videoUrl);
    }
  };

  // Start download
  const handleDownload = async () => {
    try {
      await startDownload(videoUrl, selectedFormat);
      alert('Download started!');
    } catch (error) {
      alert('Error: ' + error.message);
    }
  };

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '20px' }}>
      <h1>🎬 Video Downloader</h1>

      {/* URL Input */}
      <div style={{ marginBottom: '20px', padding: '15px', border: '1px solid #ddd' }}>
        <h2>Step 1: Enter Video URL</h2>
        <input
          type="text"
          placeholder="Enter video URL..."
          value={videoUrl}
          onChange={handleUrlChange}
          style={{
            width: '100%',
            padding: '10px',
            marginBottom: '10px',
            fontSize: '14px',
            borderRadius: '4px',
            border: '1px solid #ccc'
          }}
        />
        <button onClick={handleFetchInfo} disabled={!videoUrl}>
          Get Video Info
        </button>
      </div>

      {/* Video Info Display */}
      {infoLoading && <p>Loading video info...</p>}
      {info && (
        <div style={{ marginBottom: '20px', padding: '15px', border: '1px solid #ddd' }}>
          <h2>Step 2: Select Format</h2>
          
          {/* Thumbnail */}
          {info.thumbnail && (
            <img
              src={info.thumbnail}
              alt={info.title}
              style={{ width: '300px', marginBottom: '10px', borderRadius: '4px' }}
            />
          )}

          {/* Video Details */}
          <div>
            <h3>{info.title}</h3>
            <p><strong>Channel:</strong> {info.uploader}</p>
            <p><strong>Duration:</strong> {Math.round(info.duration / 60)} minutes</p>
            <p><strong>Views:</strong> {info.viewCount?.toLocaleString()}</p>
            <p>{info.description?.substring(0, 200)}...</p>
          </div>

          {/* Format Selection */}
          <div style={{ marginTop: '15px' }}>
            <label>
              <strong>Select Quality:</strong>
              <select
                value={selectedFormat}
                onChange={(e) => setSelectedFormat(e.target.value)}
                style={{ marginLeft: '10px', padding: '5px' }}
              >
                <option value="best">Best (Auto)</option>
                <option value="bestvideo+bestaudio">Best Video + Audio (Highest)</option>
                <option value="best[height<=720]">720p or less</option>
                <option value="best[height<=1080]">1080p or less</option>
                <option value="bestaudio">Audio Only</option>
                {formats.map((format) => (
                  <option key={format.format_id} value={format.format_id}>
                    {format.format} ({format.ext}) - {format.height ? `${format.height}p` : 'audio'}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <button onClick={handleDownload} style={{ marginTop: '15px' }}>
            ⬇️ Download Video
          </button>
        </div>
      )}

      {/* Downloads List */}
      {downloads.length > 0 && (
        <div style={{ marginTop: '20px', padding: '15px', border: '1px solid #ddd' }}>
          <h2>Downloads</h2>
          {downloads.map((download) => (
            <div
              key={download.id}
              style={{
                padding: '10px',
                marginBottom: '10px',
                border: '1px solid #eee',
                borderRadius: '4px'
              }}
            >
              <p><strong>{download.url}</strong></p>
              <p>Status: <span style={{ 
                color: download.status === 'completed' ? 'green' : 
                       download.status === 'failed' ? 'red' : 'blue'
              }}>{download.status.toUpperCase()}</span></p>
              <div style={{
                width: '100%',
                height: '20px',
                backgroundColor: '#f0f0f0',
                borderRadius: '4px',
                overflow: 'hidden',
                marginBottom: '10px'
              }}>
                <div
                  style={{
                    width: `${download.progress}%`,
                    height: '100%',
                    backgroundColor: '#4CAF50',
                    transition: 'width 0.3s'
                  }}
                />
              </div>
              <p>{download.progress}% Complete</p>
              
              {download.status === 'downloading' && (
                <button onClick={() => cancelDownload(download.id)}>
                  Cancel
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Error Display */}
      {(dlError) && (
        <div style={{
          marginTop: '20px',
          padding: '15px',
          backgroundColor: '#ffebee',
          color: '#c62828',
          borderRadius: '4px'
        }}>
          <strong>Error:</strong> {dlError}
        </div>
      )}
    </div>
  );
}

export default VideoDownloader;
