import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';

import { validate } from '../middleware/index.js';
import { requestOtpSchema, verifyOtpSchema, refreshTokenSchema } from '../validators/index.js';
import { sendSuccess, sendError, asyncHandler } from '../utils/response.js';
import { ApiError } from '../utils/apiError.js';
import User from '../models/User.js';
import OtpRequest from '../models/OtpRequest.js';
import logger from '../utils/logger.js';

const router = Router();

// Stricter rate limit for OTP endpoint
const otpLimiter = rateLimit({
    windowMs: parseInt(process.env.OTP_RATE_LIMIT_WINDOW_MINUTES || '10') * 60 * 1000,
    max: parseInt(process.env.OTP_RATE_LIMIT_REQUESTS || '5'),
    message: {
        success: false,
        error: 'Too many OTP requests, please try again later',
        code: 'OTP_RATE_LIMIT_EXCEEDED',
        serverTime: new Date().toISOString()
    }
});

/**
 * Generate OTP
 */
function generateOtp() {
    const length = parseInt(process.env.OTP_LENGTH || '6');
    let otp = '';
    for (let i = 0; i < length; i++) {
        otp += Math.floor(Math.random() * 10);
    }
    return otp;
}

/**
 * Generate JWT tokens
 */
function generateTokens(userId) {
    const accessToken = jwt.sign(
        { userId },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_ACCESS_EXPIRES || '15m' }
    );

    const refreshToken = jwt.sign(
        { userId, type: 'refresh' },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_REFRESH_EXPIRES || '30d' }
    );

    return { accessToken, refreshToken };
}

/**
 * POST /auth/otp
 * Request OTP for phone number
 */
router.post('/otp', otpLimiter, validate(requestOtpSchema), asyncHandler(async (req, res) => {
    const { phone } = req.validated;

    // Generate OTP
    const otp = generateOtp();
    const otpHash = await bcrypt.hash(otp, 10);

    // Calculate expiry
    const expiryMinutes = parseInt(process.env.OTP_EXPIRY_MINUTES || '10');
    const expiresAt = new Date(Date.now() + expiryMinutes * 60 * 1000);

    // Create OTP request
    const otpRequest = await OtpRequest.create({
        phone,
        otpHash,
        expiresAt
    });

    // TODO: Send OTP via SMS adapter
    // For development, log the OTP
    if (process.env.NODE_ENV !== 'production') {
        logger.info(`[DEV] OTP for ${phone}: ${otp}`);
    }

    sendSuccess(res, {
        requestId: otpRequest._id.toString(),
        expiresIn: expiryMinutes * 60 // seconds
    }, 'OTP sent successfully');
}));

/**
 * POST /auth/verify
 * Verify OTP and return tokens
 */
router.post('/verify', validate(verifyOtpSchema), asyncHandler(async (req, res) => {
    const { requestId, otp } = req.validated;

    // Find OTP request
    const otpRequest = await OtpRequest.findById(requestId);

    if (!otpRequest) {
        throw ApiError.badRequest('Invalid or expired OTP request', 'INVALID_OTP_REQUEST');
    }

    // Check if expired
    if (otpRequest.expiresAt < new Date()) {
        await OtpRequest.deleteOne({ _id: requestId });
        throw ApiError.badRequest('OTP has expired', 'OTP_EXPIRED');
    }

    // Check attempts
    if (otpRequest.attempts >= otpRequest.maxAttempts) {
        await OtpRequest.deleteOne({ _id: requestId });
        throw ApiError.tooManyRequests('Too many failed attempts', 'MAX_OTP_ATTEMPTS');
    }

    // Verify OTP
    const isValid = await bcrypt.compare(otp, otpRequest.otpHash);

    if (!isValid) {
        await OtpRequest.updateOne({ _id: requestId }, { $inc: { attempts: 1 } });
        throw ApiError.badRequest('Invalid OTP', 'INVALID_OTP');
    }

    // Delete OTP request
    await OtpRequest.deleteOne({ _id: requestId });

    // Find or create user
    let user = await User.findOne({ phone: otpRequest.phone });

    if (!user) {
        user = await User.create({ phone: otpRequest.phone });
    }

    // Generate tokens
    const { accessToken, refreshToken } = generateTokens(user._id);

    // Store hashed refresh token
    const refreshTokenHash = await bcrypt.hash(refreshToken, 10);
    await User.updateOne({ _id: user._id }, { refreshTokenHash });

    sendSuccess(res, {
        accessToken,
        refreshToken,
        user: {
            id: user._id,
            phone: user.phone,
            name: user.name,
            timezone: user.timezone,
            consent: user.consent
        }
    }, 'Authentication successful');
}));

/**
 * POST /auth/refresh
 * Refresh access token
 */
router.post('/refresh', validate(refreshTokenSchema), asyncHandler(async (req, res) => {
    const { refreshToken } = req.validated;

    try {
        // Verify refresh token
        const decoded = jwt.verify(refreshToken, process.env.JWT_SECRET);

        if (decoded.type !== 'refresh') {
            throw ApiError.unauthorized('Invalid token type', 'INVALID_TOKEN_TYPE');
        }

        // Find user and verify token hash
        const user = await User.findById(decoded.userId);

        if (!user || !user.refreshTokenHash) {
            throw ApiError.unauthorized('Invalid refresh token', 'INVALID_REFRESH_TOKEN');
        }

        const isValid = await bcrypt.compare(refreshToken, user.refreshTokenHash);

        if (!isValid) {
            throw ApiError.unauthorized('Invalid refresh token', 'INVALID_REFRESH_TOKEN');
        }

        // Generate new tokens
        const tokens = generateTokens(user._id);

        // Update stored refresh token hash
        const newRefreshTokenHash = await bcrypt.hash(tokens.refreshToken, 10);
        await User.updateOne({ _id: user._id }, { refreshTokenHash: newRefreshTokenHash });

        sendSuccess(res, {
            accessToken: tokens.accessToken,
            refreshToken: tokens.refreshToken
        }, 'Token refreshed successfully');

    } catch (error) {
        if (error.name === 'TokenExpiredError') {
            throw ApiError.unauthorized('Refresh token expired', 'REFRESH_TOKEN_EXPIRED');
        }
        throw error;
    }
}));

/**
 * POST /auth/logout
 * Revoke refresh token
 */
router.post('/logout', asyncHandler(async (req, res) => {
    const authHeader = req.headers.authorization;

    if (authHeader && authHeader.startsWith('Bearer ')) {
        const token = authHeader.split(' ')[1];

        try {
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            await User.updateOne({ _id: decoded.userId }, { $unset: { refreshTokenHash: 1 } });
        } catch (err) {
            // Ignore token errors during logout
        }
    }

    sendSuccess(res, null, 'Logged out successfully');
}));

export default router;
