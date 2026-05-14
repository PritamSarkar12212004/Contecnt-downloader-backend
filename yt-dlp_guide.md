# 🚀 yt-dlp + React Native — Complete Documentation

> **Meri Architecture:** Backend sirf `yt-dlp -g` se **Direct Link** nikalega.
> Download hamesha **User ke Phone** par seedha hoga. Server par kuch bhi save nahi hoga.
> **Zero Double Download. Zero Server Storage.**

---

## 📋 Table of Contents

1. [Architecture Overview](#architecture)
2. [Backend Setup (Node.js)](#backend)
3. [React Native Setup](#rn-setup)
4. [Platform-wise Options](#platforms)
   - YouTube
   - Instagram
   - Facebook
   - TikTok
   - Twitter/X
   - SoundCloud (Audio)
5. [Quality Selection Guide](#quality)
6. [Thumbnail Guide](#thumbnail)
7. [API Reference](#api)
8. [Complete React Native Code](#code)

---

## 1. 🏗️ Architecture Overview {#architecture}

```
User (React Native App)
        |
        | 1. URL + Quality bhejo
        ↓
Node.js Backend Server
        |
        | 2. yt-dlp -g se Direct Link nikalo
        ↓
yt-dlp (sirf link deta hai, download nahi karta)
        |
        | 3. Direct CDN Link wapas bhejo
        ↓
User (React Native App)
        |
        | 4. App seedha CDN se download karta hai
        ↓
User ke Phone ki Gallery ✅
```

**Fayde:**
- ✅ Server par **0 bytes** save hota hai
- ✅ Download speed **Maximum** hoti hai (direct CDN)
- ✅ Server cost minimum
- ✅ User ka data ek baar hi use hota hai

---

## 2. 🖥️ Backend Setup (Node.js) {#backend}

### Installation

```bash
mkdir yt-dlp-server
cd yt-dlp-server
npm init -y
npm install express cors
```

### Server Code (`server.js`)

```javascript
const express = require('express');
const { exec } = require('child_process');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// yt-dlp ka path (Windows pe)
const YTDLP_PATH = 'yt-dlp'; // ya full path: 'C:/path/to/yt-dlp.exe'

// ============================================
// 1. FORMAT LIST (Available Qualities dekhna)
// ============================================
app.post('/api/formats', (req, res) => {
  const { url } = req.body;
  if (!url) return res.status(400).json({ error: 'URL required' });

  const cmd = `${YTDLP_PATH} -J "${url}"`;

  exec(cmd, { timeout: 30000 }, (err, stdout, stderr) => {
    if (err) return res.status(500).json({ error: 'URL se formats nahi mile', details: stderr });

    try {
      const info = JSON.parse(stdout);
      const formats = (info.formats || []).map(f => ({
        id: f.format_id,
        ext: f.ext,
        resolution: f.resolution || `${f.width}x${f.height}`,
        height: f.height,
        fps: f.fps,
        vcodec: f.vcodec,
        acodec: f.acodec,
        filesize: f.filesize,
        format_note: f.format_note,
      }));

      res.json({
        title: info.title,
        thumbnail: info.thumbnail,
        duration: info.duration,
        uploader: info.uploader,
        formats: formats,
      });
    } catch (e) {
      res.status(500).json({ error: 'JSON parse error' });
    }
  });
});

// ============================================
// 2. DIRECT LINK (Frontend se download)
// ============================================
app.post('/api/get-link', (req, res) => {
  const { url, format, quality } = req.body;
  if (!url) return res.status(400).json({ error: 'URL required' });

  // Format string banana
  let formatStr = 'bestvideo[ext=mp4]+bestaudio[ext=m4a]/best[ext=mp4]/best';

  if (format === 'audio') {
    formatStr = 'bestaudio[ext=m4a]/bestaudio';
  } else if (quality) {
    // quality = "1080", "720", "480", "360", "worst"
    if (quality === 'worst') {
      formatStr = 'worst[ext=mp4]/worst';
    } else {
      formatStr = `bestvideo[height<=${quality}][ext=mp4]+bestaudio[ext=m4a]/best[height<=${quality}][ext=mp4]/best[height<=${quality}]`;
    }
  }

  const cmd = `${YTDLP_PATH} -f "${formatStr}" -g "${url}"`;

  exec(cmd, { timeout: 30000 }, (err, stdout, stderr) => {
    if (err) return res.status(500).json({ error: 'Link nahi mila', details: stderr });

    const links = stdout.trim().split('\n').filter(Boolean);

    res.json({
      videoUrl: links[0] || null,   // Video URL (ya single URL)
      audioUrl: links[1] || null,   // Audio URL (agar alag hain)
      isMerged: links.length === 1, // Agar ek link hai toh audio+video dono hain
    });
  });
});

// ============================================
// 3. THUMBNAIL LINK
// ============================================
app.post('/api/thumbnail', (req, res) => {
  const { url } = req.body;
  if (!url) return res.status(400).json({ error: 'URL required' });

  const cmd = `${YTDLP_PATH} -J "${url}"`;

  exec(cmd, { timeout: 30000 }, (err, stdout) => {
    if (err) return res.status(500).json({ error: 'Thumbnail nahi mila' });

    try {
      const info = JSON.parse(stdout);
      res.json({
        thumbnail: info.thumbnail,
        thumbnails: info.thumbnails || [],
        title: info.title,
        duration: info.duration,
        uploader: info.uploader,
      });
    } catch (e) {
      res.status(500).json({ error: 'Parse error' });
    }
  });
});

app.listen(3000, () => console.log('✅ Server running on port 3000'));
```

### Server Chalane ka Command:
```bash
node server.js
```

---

## 3. 📱 React Native Setup {#rn-setup}

### Dependencies Install Karein:

```bash
npm install rn-fetch-blob
npm install @react-native-community/progress-bar-android
npm install @react-native-community/progress-view

# Android permissions ke liye (android/app/src/main/AndroidManifest.xml)
# WRITE_EXTERNAL_STORAGE permission add karein
```

### Android Permissions (`AndroidManifest.xml` mein add karein):

```xml
<uses-permission android:name="android.permission.WRITE_EXTERNAL_STORAGE"/>
<uses-permission android:name="android.permission.READ_EXTERNAL_STORAGE"/>
<uses-permission android:name="android.permission.INTERNET"/>
```

---

## 4. 🌐 Platform-wise Options {#platforms}

### 🎬 YouTube

| Quality | Format String | Notes |
|---------|--------------|-------|
| Best (Default) | `bestvideo[ext=mp4]+bestaudio[ext=m4a]` | Video+Audio alag aata hai |
| 1080p | `bestvideo[height<=1080][ext=mp4]+bestaudio` | HD |
| 720p | `bestvideo[height<=720][ext=mp4]+bestaudio` | Recommended |
| 480p | `bestvideo[height<=480][ext=mp4]+bestaudio` | Medium |
| 360p | `bestvideo[height<=360][ext=mp4]+bestaudio` | Low |
| Sirf Audio | `bestaudio[ext=m4a]` | M4A format |
| Sirf Audio MP3 | `-x --audio-format mp3` | Post-process required |

> ⚠️ **Important:** YouTube par Video aur Audio **alag-alag** links aate hain `-g` se. Do links aati hain. Inhe merge karna **server side** par karna padega using ffmpeg STREAM, ya React Native mein dono alag-alag download karke merge karna padega.

**YouTube ke liye Best Strategy:** Single merged link ke liye:
```
best[ext=mp4]/best
```
(Quality thodi kam hogi lekin single link aayegi — no merge needed!)

---

### 📸 Instagram

| Content Type | Format String | Notes |
|-------------|--------------|-------|
| Reel/Video | `best` | Single link mein audio+video |
| Story | `best` | Cookies chahiye private account ke liye |
| Post (image) | `best` | Image URL milegi |

```bash
# Command:
yt-dlp -g "https://www.instagram.com/p/POST_ID/"
# Output: Ek single URL — seedha download karo!
```

> ✅ **Instagram best platform hai** is architecture ke liye — ek hi link milti hai!

---

### 📘 Facebook

| Content Type | Format String | Notes |
|-------------|--------------|-------|
| Video (HD) | `best[height>=720]` | HD version |
| Video (SD) | `worst` | Chota size |
| Reel | `best` | Auto detect |

```bash
yt-dlp -g "https://www.facebook.com/watch?v=VIDEO_ID"
```

---

### 🎵 TikTok

| Option | Format | Notes |
|--------|--------|-------|
| Video + Audio | `best` | Watermark ke saath |
| No Watermark | `download_addr-0` | Format ID |

```bash
yt-dlp -g "https://www.tiktok.com/@user/video/VIDEO_ID"
# Output: Single merged URL ✅
```

---

### 🐦 Twitter/X

| Option | Format | Notes |
|--------|--------|-------|
| Best Quality | `best` | Single link |
| 720p | `best[height<=720]` | |

```bash
yt-dlp -g "https://twitter.com/user/status/TWEET_ID"
```

---

### 🎶 SoundCloud (Audio Only)

```bash
yt-dlp -g "https://soundcloud.com/artist/track"
# Output: Direct audio stream URL ✅
```

---

## 5. 🎯 Quality Selection Guide {#quality}

### Frontend mein Quality Selector kaise banayein:

```javascript
const QUALITY_OPTIONS = [
  { label: '🏆 Best Quality (Auto)', value: 'best', format: 'best[ext=mp4]/best' },
  { label: '📺 1080p (Full HD)', value: '1080', format: 'bestvideo[height<=1080][ext=mp4]+bestaudio/best[height<=1080]' },
  { label: '📺 720p (HD)', value: '720', format: 'bestvideo[height<=720][ext=mp4]+bestaudio/best[height<=720]' },
  { label: '📱 480p (Medium)', value: '480', format: 'bestvideo[height<=480][ext=mp4]+bestaudio/best[height<=480]' },
  { label: '💾 360p (Low/Data Saver)', value: '360', format: 'best[height<=360][ext=mp4]/worst' },
  { label: '🎵 Audio Only (M4A)', value: 'audio', format: 'bestaudio[ext=m4a]/bestaudio' },
];
```

---

## 6. 🖼️ Thumbnail Guide {#thumbnail}

Server se thumbnail URL nikalna:

```javascript
// API Call:
const response = await fetch('http://your-server:3000/api/thumbnail', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ url: videoUrl }),
});
const data = await response.json();
// data.thumbnail => Direct image URL (React Native mein <Image source={{uri: data.thumbnail}} /> use karein)
```

**Thumbnail React Native mein:**
```jsx
<Image
  source={{ uri: thumbnailUrl }}
  style={{ width: 300, height: 180 }}
  resizeMode="cover"
/>
```

---

## 7. 📡 API Reference {#api}

| Endpoint | Method | Body | Response |
|----------|--------|------|----------|
| `/api/formats` | POST | `{ url }` | `{ title, thumbnail, formats[] }` |
| `/api/get-link` | POST | `{ url, quality, format }` | `{ videoUrl, audioUrl, isMerged }` |
| `/api/thumbnail` | POST | `{ url }` | `{ thumbnail, title, duration }` |

---

## 8. 💻 Complete React Native Code {#code}

### `DownloaderService.js` (API Calls)

```javascript
const BASE_URL = 'http://10.0.2.2:3000'; // Android Emulator ke liye; Real device pe IP lagao

export const getVideoInfo = async (url) => {
  const res = await fetch(`${BASE_URL}/api/thumbnail`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url }),
  });
  return res.json();
};

export const getFormats = async (url) => {
  const res = await fetch(`${BASE_URL}/api/formats`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url }),
  });
  return res.json();
};

export const getDirectLink = async (url, quality = 'best') => {
  const res = await fetch(`${BASE_URL}/api/get-link`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url, quality }),
  });
  return res.json();
};
```

---

### `DownloaderScreen.js` (Main Screen)

```jsx
import React, { useState } from 'react';
import {
  View, TextInput, Text, TouchableOpacity,
  Image, ActivityIndicator, PermissionsAndroid, StyleSheet,
} from 'react-native';
import RNFetchBlob from 'rn-fetch-blob';
import { getVideoInfo, getDirectLink } from './DownloaderService';

const QUALITY_OPTIONS = [
  { label: 'Best', value: 'best' },
  { label: '1080p', value: '1080' },
  { label: '720p', value: '720' },
  { label: '480p', value: '480' },
  { label: '360p', value: '360' },
  { label: 'Audio Only', value: 'audio' },
];

export default function DownloaderScreen() {
  const [url, setUrl] = useState('');
  const [info, setInfo] = useState(null);
  const [quality, setQuality] = useState('best');
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState('');

  // Step 1: Video Info Fetch
  const fetchInfo = async () => {
    if (!url) return;
    setLoading(true);
    setStatus('Video info aa rahi hai...');
    try {
      const data = await getVideoInfo(url);
      setInfo(data);
      setStatus('');
    } catch (e) {
      setStatus('❌ URL check karo!');
    }
    setLoading(false);
  };

  // Step 2: Direct Link lo aur download karo
  const downloadVideo = async () => {
    setLoading(true);
    setStatus('Direct link nikal raha hai...');

    try {
      // Permission maango (Android)
      await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE
      );

      // Backend se direct CDN link lo
      const { videoUrl, isMerged } = await getDirectLink(url, quality);

      if (!videoUrl) {
        setStatus('❌ Link nahi mila');
        setLoading(false);
        return;
      }

      setStatus('⬇️ Download shuru ho gayi...');

      const ext = quality === 'audio' ? 'm4a' : 'mp4';
      const filename = `yt-dlp_${Date.now()}.${ext}`;
      const downloadPath = RNFetchBlob.fs.dirs.DownloadDir + '/' + filename;

      // Seedha CDN se download — Server pe kuch save nahi hoga!
      RNFetchBlob.config({
        path: downloadPath,
        addAndroidDownloads: {
          useDownloadManager: true,
          notification: true,
          title: info?.title || filename,
          description: 'Downloading...',
          mime: quality === 'audio' ? 'audio/mp4' : 'video/mp4',
        },
      })
        .fetch('GET', videoUrl)
        .progress((received, total) => {
          const percent = Math.floor((received / total) * 100);
          setProgress(percent);
          setStatus(`⬇️ ${percent}% download ho gayi`);
        })
        .then(() => {
          setStatus(`✅ Download complete! Gallery check karo.`);
          setLoading(false);
        })
        .catch((err) => {
          setStatus('❌ Download fail: ' + err.message);
          setLoading(false);
        });
    } catch (e) {
      setStatus('❌ Error: ' + e.message);
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>🚀 Video Downloader</Text>

      {/* URL Input */}
      <TextInput
        style={styles.input}
        placeholder="YouTube, Instagram, TikTok URL daalo..."
        value={url}
        onChangeText={setUrl}
      />
      <TouchableOpacity style={styles.btn} onPress={fetchInfo}>
        <Text style={styles.btnText}>🔍 Video Info Fetch Karo</Text>
      </TouchableOpacity>

      {/* Video Info Card */}
      {info && (
        <View style={styles.card}>
          <Image source={{ uri: info.thumbnail }} style={styles.thumb} />
          <Text style={styles.videoTitle}>{info.title}</Text>
          <Text style={styles.sub}>By: {info.uploader}</Text>

          {/* Quality Selector */}
          <Text style={styles.label}>Quality Select Karo:</Text>
          <View style={styles.qualityRow}>
            {QUALITY_OPTIONS.map((q) => (
              <TouchableOpacity
                key={q.value}
                style={[styles.qualityBtn, quality === q.value && styles.qualityBtnActive]}
                onPress={() => setQuality(q.value)}
              >
                <Text style={quality === q.value ? styles.qualityTextActive : styles.qualityText}>
                  {q.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Download Button */}
          <TouchableOpacity style={styles.dlBtn} onPress={downloadVideo} disabled={loading}>
            <Text style={styles.dlBtnText}>⬇️ Download Karo</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Status */}
      {loading && <ActivityIndicator size="large" color="#6C63FF" />}
      {status !== '' && <Text style={styles.status}>{status}</Text>}
      {progress > 0 && progress < 100 && (
        <Text style={styles.progress}>{progress}%</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#0F0F1A' },
  title: { fontSize: 24, fontWeight: 'bold', color: '#fff', marginBottom: 20, textAlign: 'center' },
  input: { backgroundColor: '#1E1E2E', color: '#fff', borderRadius: 10, padding: 12, marginBottom: 10 },
  btn: { backgroundColor: '#6C63FF', padding: 14, borderRadius: 10, alignItems: 'center', marginBottom: 10 },
  btnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  card: { backgroundColor: '#1E1E2E', borderRadius: 15, padding: 15, marginTop: 10 },
  thumb: { width: '100%', height: 180, borderRadius: 10, marginBottom: 10 },
  videoTitle: { color: '#fff', fontWeight: 'bold', fontSize: 14, marginBottom: 5 },
  sub: { color: '#aaa', fontSize: 12, marginBottom: 10 },
  label: { color: '#ccc', marginBottom: 8 },
  qualityRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 15 },
  qualityBtn: { backgroundColor: '#2E2E4E', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
  qualityBtnActive: { backgroundColor: '#6C63FF' },
  qualityText: { color: '#aaa', fontSize: 12 },
  qualityTextActive: { color: '#fff', fontWeight: 'bold', fontSize: 12 },
  dlBtn: { backgroundColor: '#00C9A7', padding: 14, borderRadius: 10, alignItems: 'center' },
  dlBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  status: { color: '#fff', textAlign: 'center', marginTop: 15 },
  progress: { color: '#6C63FF', textAlign: 'center', fontSize: 20, fontWeight: 'bold', marginTop: 5 },
});
```

---

## ⚠️ Important Notes

1. **YouTube pe 2 Links:** YouTube par best quality ke liye video+audio alag-alag aate hain. Sirf MP4 single link ke liye `best[ext=mp4]/best` use karo — quality thodi kam hogi.
2. **Instagram/TikTok/Facebook:** Single merged link milti hai — best experience! ✅
3. **Private Videos:** `--cookies-from-browser chrome` server command mein add karo.
4. **Real Device:** `10.0.2.2` ki jagah apne computer ka actual IP address use karo (e.g., `192.168.1.5`).

---

*Documentation by Antigravity AI — Last Updated: May 2026*
