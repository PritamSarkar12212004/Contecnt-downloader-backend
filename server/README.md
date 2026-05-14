# yt-dlp API Server

A professional Node.js/Express server that exposes all yt-dlp features via a RESTful API.

## Features

✨ **Complete yt-dlp Integration**
- Video download with format selection
- Batch/playlist downloads
- Video information extraction
- Extractor listing and search
- Real-time download progress tracking
- Download queue management

🔒 **Security & Performance**
- CORS support with configurable origins
- Rate limiting
- Input validation and sanitization
- Request compression
- Helmet.js security headers
- Error handling and logging

🏗️ **Architecture**
- ES modules (type: "module")
- Clean separation of concerns (routes, controllers, services)
- Comprehensive middleware stack
- Async/await support
- In-memory caching for performance
- Queue system for concurrent downloads

## Project Structure

```
server/
├── src/
│   ├── index.js                    # Express app entry point
│   ├── config/
│   │   └── environment.js          # Configuration management
│   ├── constants/
│   │   └── index.js               # Constants and enums
│   ├── controllers/
│   │   └── index.js               # Business logic controllers
│   ├── routes/
│   │   ├── download.js            # Download routes
│   │   ├── info.js                # Video info routes
│   │   ├── extractor.js           # Extractor routes
│   │   ├── playlist.js            # Playlist routes
│   │   └── system.js              # System/health routes
│   ├── services/
│   │   └── ytDlpService.js        # yt-dlp integration service
│   ├── middlewares/
│   │   └── index.js               # All middleware functions
│   ├── utils/
│   │   ├── errors.js              # Error classes
│   │   ├── helpers.js             # Utility functions
│   │   └── stores.js              # In-memory stores
│   └── types/
│       └── index.js               # TypeScript type definitions
├── package.json
├── .env
├── .env.example
├── .gitignore
└── README.md
```

## Installation

### Prerequisites
- Node.js 18+ 
- yt-dlp installed (`pip install yt-dlp`)
- npm or yarn

### Setup

1. **Install dependencies**
```bash
cd server
npm install
```

2. **Configure environment**
```bash
# Copy example env file
cp .env.example .env

# Edit .env with your settings
nano .env
```

3. **Create downloads directory**
```bash
mkdir downloads
```

4. **Verify yt-dlp installation**
```bash
which yt-dlp
yt-dlp --version
```

## Usage

### Development Mode
```bash
npm run dev
```
Runs with file watching - restarts on code changes.

### Production Mode
```bash
npm run build   # Compile TypeScript (if using)
npm start       # Run the server
```

### Testing
```bash
npm test
```

## API Endpoints

### System Endpoints
```
GET  /                    # API info
GET  /health              # Health check
GET  /api/health          # Detailed health check
GET  /api/status          # Server status
GET  /api/capabilities    # Server capabilities
```

### Download Endpoints
```
POST /api/download                    # Start download
GET  /api/download                    # List all downloads
GET  /api/download/:downloadId        # Get download status
DELETE /api/download/:downloadId      # Cancel download
POST /api/download/history/clear      # Clear old downloads
```

### Video Info Endpoints
```
GET  /api/info           # Get video information (url query param)
GET  /api/info/formats   # Get available formats (url query param)
GET  /api/info/search    # Search videos (query query param)
```

### Extractor Endpoints
```
GET  /api/extractors                 # List all extractors (paginated)
GET  /api/extractors/search          # Search extractors
GET  /api/extractors/:name           # Get extractor details
```

### Playlist Endpoints
```
GET  /api/playlist        # Get playlist info
POST /api/playlist        # Download playlist
```

## Example Requests

### Get Video Information
```bash
curl "http://localhost:3000/api/info?url=https://www.youtube.com/watch?v=dQw4w9WgXcQ"
```

### Start a Download
```bash
curl -X POST http://localhost:3000/api/download \
  -H "Content-Type: application/json" \
  -d '{
    "url": "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    "format": "best",
    "outputTemplate": "%(title)s.%(ext)s"
  }'
```

### Check Download Status
```bash
curl "http://localhost:3000/api/download/550e8400-e29b-41d4-a716-446655440000"
```

### List All Extractors
```bash
curl "http://localhost:3000/api/extractors?page=1&limit=50"
```

### Get Extractor Details
```bash
curl "http://localhost:3000/api/extractors/youtube"
```

## Configuration

### Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `NODE_ENV` | development | Node environment |
| `PORT` | 3000 | Server port |
| `ALLOWED_ORIGINS` | localhost origins | CORS allowed origins |
| `YT_DLP_PATH` | yt-dlp | Path to yt-dlp executable |
| `DOWNLOAD_DIR` | ./downloads | Download directory |
| `MAX_CONCURRENT_DOWNLOADS` | 5 | Max concurrent downloads |
| `REQUEST_TIMEOUT` | 30000 | Request timeout in ms |
| `LOG_LEVEL` | combined | Morgan log level |

### CORS Configuration

Customize CORS origins in `.env`:
```
ALLOWED_ORIGINS=https://example.com,https://app.example.com
```

## Features in Detail

### Download Management
- ✅ Queue system with concurrent download limits
- ✅ Real-time progress tracking
- ✅ Download cancellation
- ✅ Format selection
- ✅ Custom output naming

### Video Information
- ✅ Full metadata extraction
- ✅ Format enumeration with quality/codec details
- ✅ Thumbnail retrieval
- ✅ Duration and view count
- ✅ Live stream detection

### Extractor Management
- ✅ Complete extractor listing
- ✅ Search across 500+ extractors
- ✅ Extractor information and capabilities
- ✅ Caching for performance

### Playlist Support
- ✅ Playlist info extraction
- ✅ Individual item download
- ✅ Selective item range downloads
- ✅ Batch processing

## Performance Optimizations

1. **Caching**
   - Video info cached for 1 hour
   - Extractors cached for 24 hours
   - Format list cached per URL

2. **Compression**
   - gzip compression enabled
   - Body size limited to 10MB

3. **Rate Limiting**
   - 100 requests per minute per IP
   - Configurable per environment

4. **Queue Management**
   - Max 5 concurrent downloads
   - Queue processing with promises
   - Automatic cleanup of old entries

## Error Handling

The API uses consistent error responses:

```json
{
  "success": false,
  "error": "Error message",
  "errorType": "ERROR_TYPE",
  "statusCode": 400,
  "details": {}
}
```

### Error Types
- `VALIDATION_ERROR` - Invalid input
- `NOT_FOUND` - Resource not found
- `UNAUTHORIZED` - Authentication required
- `DOWNLOAD_FAILED` - Download error
- `YT_DLP_NOT_FOUND` - yt-dlp not available
- `INTERNAL_ERROR` - Server error

## Frontend Integration

### React Example
```javascript
const downloadVideo = async (url, format = 'best') => {
  const response = await fetch('http://localhost:3000/api/download', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url, format })
  });

  const data = await response.json();
  return data.data.downloadId;
};

const checkStatus = async (downloadId) => {
  const response = await fetch(
    `http://localhost:3000/api/download/${downloadId}`
  );
  return response.json();
};
```

### Vue Example
```javascript
async downloadVideo(url, format) {
  const { data } = await this.$http.post('/api/download', {
    url,
    format: format || 'best'
  });
  return data.data.downloadId;
}
```

## Troubleshooting

### "yt-dlp is not installed or not in PATH"
```bash
# Install yt-dlp
pip install --upgrade yt-dlp

# Verify installation
which yt-dlp
yt-dlp --version
```

### CORS errors
- Check `ALLOWED_ORIGINS` in `.env`
- Ensure frontend URL is in the list
- Restart server after changes

### Download fails
- Check download directory exists: `mkdir downloads`
- Verify yt-dlp is working: `yt-dlp https://www.youtube.com/watch?v=test`
- Check logs for error details

### Port already in use
```bash
# Change PORT in .env or
kill $(lsof -t -i :3000)
```

## Development

### Code Style
- Use ES modules
- Async/await for async operations
- JSDoc for type hints
- Consistent error handling

### Adding New Routes
1. Create controller method in `controllers/`
2. Create route file in `routes/`
3. Import and register in `src/index.js`
4. Add to API documentation

## Production Deployment

### Environment Setup
```bash
# Production
NODE_ENV=production
PORT=3000
ALLOWED_ORIGINS=https://yourdomain.com
```

### Performance Tips
- Use a process manager (PM2)
- Enable reverse proxy (nginx)
- Set up logging aggregation
- Monitor memory usage
- Use Redis for caching

## License

MIT - See LICENSE file

## Support

For issues, questions, or contributions:
1. Check the troubleshooting section
2. Review API documentation
3. Check yt-dlp compatibility
4. Open an issue with details

---

**Made with ❤️ for accessing yt-dlp features via REST API**
