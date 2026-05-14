export default {
  port: process.env.PORT || 3000,
  env: process.env.NODE_ENV || 'development',
  corsOptions: {
    origin: process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:3000', 'http://localhost:5173'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
  },
  ytDlpPath: process.env.YT_DLP_PATH || 'yt-dlp',
  downloadDir: process.env.DOWNLOAD_DIR || './downloads',
  maxConcurrentDownloads: parseInt(process.env.MAX_CONCURRENT_DOWNLOADS || '5', 10),
  requestTimeout: parseInt(process.env.REQUEST_TIMEOUT || '30000', 10),
  logLevel: process.env.LOG_LEVEL || 'combined'
};
