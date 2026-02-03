import { Router } from 'express';
import mongoose from 'mongoose';

const router = Router();

/**
 * Health Check Endpoint
 * 
 * Per BACKEND_SKILL.md line 386
 */
router.get('/', async (req, res) => {
    const mongoStatus = mongoose.connection.readyState === 1 ? 'connected' : 'disconnected';

    // Redis status would be checked here if connected
    const redisStatus = 'not_configured';

    const isHealthy = mongoStatus === 'connected';

    res.status(isHealthy ? 200 : 503).json({
        status: isHealthy ? 'ok' : 'degraded',
        mongo: mongoStatus,
        redis: redisStatus,
        uptime: process.uptime(),
        timestamp: new Date().toISOString()
    });
});

export default router;
