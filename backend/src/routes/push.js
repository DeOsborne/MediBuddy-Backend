import { Router } from 'express';

/**
 * Push Notification Routes
 * 
 * Exposes VAPID public key for Web Push subscription.
 * Private key remains server-only in environment variables.
 */
const router = Router();

/**
 * GET /push/public-key
 * 
 * Returns the VAPID public key for client-side push subscription.
 * This is safe to expose publicly - clients need this to subscribe.
 */
router.get('/public-key', (req, res) => {
    const vapidPublicKey = process.env.VAPID_PUBLIC_KEY;

    if (!vapidPublicKey) {
        return res.status(500).json({
            success: false,
            error: 'VAPID public key not configured',
            code: 'VAPID_NOT_CONFIGURED',
            serverTime: new Date().toISOString()
        });
    }

    res.json({
        success: true,
        data: {
            publicKey: vapidPublicKey
        },
        serverTime: new Date().toISOString()
    });
});

export default router;
