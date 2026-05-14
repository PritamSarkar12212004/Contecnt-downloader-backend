import express from 'express';
import { ExtractorController } from '../controllers/index.js';

const router = express.Router();

/**
 * POST /api/extractors - Get all extractors (paginated)
 * Body params: page (default 1), limit (default 50)
 */
router.post('/', ExtractorController.getAll);

/**
 * POST /api/extractors/search - Search extractors
 * Body params: query (required)
 */
router.post('/search', ExtractorController.search);

/**
 * POST /api/extractors/:name - Get extractor details
 * Params: name (extractor name)
 */
router.post('/:name', ExtractorController.getDetail);

export default router;
