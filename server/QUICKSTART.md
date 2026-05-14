# Quick Start Guide

## Prerequisites

Before starting the server, ensure you have:

1. **Node.js 18+** installed
2. **yt-dlp installed**
3. **npm or yarn**

## Installation (First Time)

### 1. Install Dependencies
```bash
cd server
npm install
```

### 2. Configure Environment
```bash
cp .env.example .env
nano .env
```

### 3. Create Downloads Directory
```bash
mkdir -p downloads
chmod 755 downloads
```

## Running the Server

### Development Mode
```bash
npm run dev
```

## Verification (Now using POST)

### 1. Check Server Health
```bash
curl -X POST http://localhost:4000/health
```

### 2. Get Video Info
```bash
curl -X POST http://localhost:4000/api/info \
  -H "Content-Type: application/json" \
  -d '{"url": "https://www.youtube.com/watch?v=dQw4w9WgXcQ"}'
```

### 3. Get Formats
```bash
curl -X POST http://localhost:4000/api/info/formats \
  -H "Content-Type: application/json" \
  -d '{"url": "https://www.youtube.com/watch?v=dQw4w9WgXcQ"}'
```

## Download Video

### Using curl
```bash
# Start download
curl -X POST http://localhost:4000/api/download \
  -H "Content-Type: application/json" \
  -d '{
    "url": "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    "format": "best"
  }'
```

### Check Download Status
```bash
curl -X POST http://localhost:4000/api/download/YOUR_ID
```

### List All Downloads
```bash
curl -X POST http://localhost:4000/api/download/list
```

## Next Steps

1. **Read API Documentation**: Check [API.md](./API.md) for all endpoints.
2. **Explore Examples**: See [examples/](./examples/) directory for React/Vue code.

---

**Happy downloading! 🚀**
