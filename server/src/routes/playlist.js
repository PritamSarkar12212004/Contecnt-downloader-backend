import express from 'express';
import { PlaylistController } from '../controllers/index.js';
import Joi from 'joi';
import { validate } from '../middlewares/index.js';

const router = express.Router();

/**
 * Playlist download validation schema
 */
const playlistDownloadSchema = Joi.object({
  url: Joi.string().uri().required(),
  format: Joi.string().default('best'),
  playlistItems: Joi.string()
});

/**
 * POST /api/playlist/info - Get playlist information
 * Body params: url (required)
 */
router.post('/info', PlaylistController.getInfo);

/**
 * POST /api/playlist - Download a playlist
 */
router.post('/', validate(playlistDownloadSchema), PlaylistController.download);

export default router;
