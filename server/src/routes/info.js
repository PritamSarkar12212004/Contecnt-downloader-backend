import express from 'express';
import { InfoController } from '../controllers/index.js';

const router = express.Router();

/**
 * POST /api/info - Get video information
 * Body params: url (required)
 */
router.post('/', InfoController.getInfo);

/**
 * POST /api/formats - Get available formats
 * Body params: url (required)
 */
router.post('/formats', InfoController.getFormats);

/**
 * POST /api/search - Search for videos
 * Body params: query (required)
 */
router.post('/search', InfoController.search);

export default router;
