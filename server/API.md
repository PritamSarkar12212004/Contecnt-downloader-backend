  # API Documentation

  ## Table of Contents
  1. [Response Format](#response-format)
  2. [Error Handling](#error-handling)
  3. [Rate Limiting](#rate-limiting)
  4. [Video Info Endpoints](#video-info-endpoints)
  5. [Download Endpoints](#download-endpoints)
  6. [Extractor Endpoints](#extractor-endpoints)
  7. [Playlist Endpoints](#playlist-endpoints)
  8. [System Endpoints](#system-endpoints)

  ---

  ## Response Format

  All responses follow a consistent JSON format:

  ### Success Response
  ```json
  {
    "success": true,
    "message": "Operation successful",
    "data": {}
  }
  ```

  ### Error Response
  ```json
  {
    "success": false,
    "error": "Error description",
    "errorType": "ERROR_TYPE",
    "statusCode": 400,
    "details": {}
  }
  ```

  ---

  ## Video Info Endpoints

  ### 1. Get Video Information
  **Endpoint:** `POST /api/info`

  Get detailed metadata about a video.

  **Request Body:**
  ```json
  {
    "url": "https://www.youtube.com/watch?v=dQw4w9WgXcQ"
  }
  ```

  ---

  ### 2. Get Available Formats
  **Endpoint:** `POST /api/info/formats`

  Get cleaned and categorized formats (Audio, Video, etc.) with direct download URLs.

  **Request Body:**
  ```json
  {
    "url": "https://www.youtube.com/watch?v=dQw4w9WgXcQ"
  }
  ```

  **Response Data Structure:**
  ```json
  {
    "videoId": "dQw4w9WgXcQ",
    "title": "Video Title",
    "formats": {
      "audioOnly": [{ "formatId": "251", "quality": "medium", "ext": "webm", "url": "..." }],
      "videoOnly": [{ "formatId": "137", "quality": "1080p", "ext": "mp4", "url": "..." }],
      "videoWithAudio": [{ "formatId": "18", "quality": "360p", "ext": "mp4", "url": "..." }]
    }
  }
  ```

  ---

  ### 3. Search Videos
  **Endpoint:** `POST /api/info/search`

  Search for videos.

  **Request Body:**
  ```json
  {
    "query": "funny cats"
  }
  ```

  ---

  ## Download Endpoints

  ### 1. Start Download (Backend)
  **Endpoint:** `POST /api/download`

  Start a download on the server.

  **Request Body:**
  ```json
  {
    "url": "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    "format": "best"
  }
  ```

  ---

  ### 2. List All Downloads
  **Endpoint:** `POST /api/download/list`

  **Request Body:**
  ```json
  {
    "status": "completed" 
  }
  ```

  ---

  ### 3. Get Download Status
  **Endpoint:** `POST /api/download/:downloadId`

  Check progress of a specific download.

  ---

  ### 4. Cancel Download
  **Endpoint:** `DELETE /api/download/:downloadId`

  ---

  ### 5. Clear Download History
  **Endpoint:** `POST /api/download/history/clear`

  **Request Body:**
  ```json
  {
    "daysOld": 1
  }
  ```

  ---

  ## Extractor Endpoints

  ### 1. List All Extractors
  **Endpoint:** `POST /api/extractors`

  **Request Body:**
  ```json
  {
    "page": 1,
    "limit": 50
  }
  ```

  ---

  ### 2. Search Extractors
  **Endpoint:** `POST /api/extractors/search`

  **Request Body:**
  ```json
  {
    "query": "youtube"
  }
  ```

  ---

  ### 3. Get Extractor Details
  **Endpoint:** `POST /api/extractors/:name`

  ---

  ## Playlist Endpoints

  ### 1. Get Playlist Information
  **Endpoint:** `POST /api/playlist/info`

  **Request Body:**
  ```json
  {
    "url": "https://www.youtube.com/playlist?list=..."
  }
  ```

  ---

  ### 2. Download Playlist
  **Endpoint:** `POST /api/playlist`

  ---

  ## System Endpoints

  ### 1. Health Check
  **Endpoint:** `POST /api/health`

  ### 2. Server Status
  **Endpoint:** `POST /api/status`

  ### 3. Server Capabilities
  **Endpoint:** `POST /api/capabilities`

  ---

  ## Curl Examples

  ### Get Video Info
  ```bash
  curl -X POST http://localhost:4000/api/info \
    -H "Content-Type: application/json" \
    -d '{"url": "https://www.youtube.com/watch?v=dQw4w9WgXcQ"}'
  ```

  ### Get Formats
  ```bash
  curl -X POST http://localhost:4000/api/info/formats \
    -H "Content-Type: application/json" \
    -d '{"url": "https://www.youtube.com/watch?v=dQw4w9WgXcQ"}'
  ```

  ---

  For more details, see [README.md](./README.md)
