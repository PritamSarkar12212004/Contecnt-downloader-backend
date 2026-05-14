import express from 'express';
import { SystemController } from '../controllers/index.js';

const router = express.Router();

/**
 * POST /api/system/health - Health check
 */
router.post('/health', SystemController.health);

/**
 * POST /api/system/status - Server status
 */
router.post('/status', SystemController.status);

/**
 * POST /api/system/capabilities - Get server capabilities
 */
router.post('/capabilities', SystemController.capabilities);

export default router;
