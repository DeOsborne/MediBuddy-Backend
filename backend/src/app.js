import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';

import { requestLogger, errorHandler, notFoundHandler } from './middleware/index.js';

// Import routes
import authRoutes from './routes/auth.js';
import profileRoutes from './routes/profiles.js';
import syncRoutes from './routes/sync.js';
import healthRoutes from './routes/health.js';
import pushRoutes from './routes/push.js';
import healthMetricRoutes from './routes/healthMetrics.js';
import medicationRoutes from './routes/medications.js';
import symptomRoutes from './routes/symptoms.js';
import reminderRoutes from './routes/reminders.js';
import summaryRoutes from './routes/summaries.js';
import caregiverRoutes from './routes/caregivers.js';
import appointmentRoutes from './routes/appointments.js';
import messageRoutes from './routes/messages.js';

/**
 * Express Application
 * 
 * Configured per BACKEND_SKILL.md with security middleware,
 * logging, and route mounting.
 */
const app = express();

// Security middleware
app.use(helmet());
app.use(cors({
    origin: process.env.CORS_ORIGIN || '*',
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Idempotency-Key']
}));

// Rate limiting
const generalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // 100 requests per window
    message: {
        success: false,
        error: 'Too many requests, please try again later',
        code: 'RATE_LIMIT_EXCEEDED',
        serverTime: new Date().toISOString()
    }
});
app.use(generalLimiter);

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Request logging
app.use(requestLogger);

// Routes
app.use('/health', healthRoutes);
app.use('/auth', authRoutes);
app.use('/profiles', profileRoutes);
app.use('/sync', syncRoutes);
app.use('/push', pushRoutes);
app.use('/api/health-metrics', healthMetricRoutes);
app.use('/api/medications', medicationRoutes);
app.use('/api/symptoms', symptomRoutes);
app.use('/api/reminders', reminderRoutes);
app.use('/api/summaries', summaryRoutes);
app.use('/api/caregivers', caregiverRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/messages', messageRoutes);

// 404 handler
app.use(notFoundHandler);

// Error handler (must be last)
app.use(errorHandler);

export default app;
