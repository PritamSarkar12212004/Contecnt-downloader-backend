import express from 'express';
import Joi from 'joi';
import { DownloadController } from '../controllers/index.js';
import { validate } from '../middlewares/index.js';

const router = express.Router();

/**
 * Download request validation schema
 */
const downloadSchema = Joi.object({
  url: Joi.string().uri().required(),
  format: Joi.string().default('best'),
  outputTemplate: Joi.string(),
  customArgs: Joi.array().items(Joi.string())
});

const clearHistorySchema = Joi.object({
  daysOld: Joi.number().min(1).default(1)
});

/**
 * POST /api/download - Start a new download
 */
router.post('/', validate(downloadSchema), DownloadController.startDownload);

/**
 * POST /api/download/list - Get all downloads
 */
router.post('/list', DownloadController.getAll);

/**
 * POST /api/download/:downloadId - Get download status
 */
router.post('/:downloadId', DownloadController.getStatus);

/**
 * DELETE /api/download/:downloadId - Cancel a download
 */
router.delete('/:downloadId', DownloadController.cancel);

/**
 * POST /api/download/history/clear - Clear old downloads
 */
router.post('/history/clear', validate(clearHistorySchema), DownloadController.clearHistory);

export default router;
