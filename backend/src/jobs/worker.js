/**
 * Job Queue Worker Entry Point
 * Starts all job processors for background task handling
 */

import dotenv from 'dotenv';
dotenv.config();

import mongoose from 'mongoose';

// Import queue processors (they auto-register their handlers)
import './reminder.scheduler.js';
import './ack.watcher.js';
import './sms.sender.js';
import './pdf.generator.js';

import {
    reminderQueue,
    smsQueue,
    pdfQueue,
    ackWatcherQueue,
    caregiverAlertQueue
} from './queues.js';

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/medibuddy';

/**
 * Initialize database connection
 */
async function connectDatabase() {
    try {
        await mongoose.connect(MONGO_URI);
        console.log('✅ MongoDB connected for worker');
    } catch (error) {
        console.error('❌ MongoDB connection failed:', error.message);
        process.exit(1);
    }
}

/**
 * Setup queue event handlers for monitoring
 */
function setupQueueEvents(queue, name) {
    queue.on('completed', (job, result) => {
        console.log(`✅ [${name}] Job ${job.id} completed`);
    });

    queue.on('failed', (job, error) => {
        console.error(`❌ [${name}] Job ${job.id} failed:`, error.message);
    });

    queue.on('stalled', (job) => {
        console.warn(`⚠️ [${name}] Job ${job.id} stalled`);
    });

    queue.on('error', (error) => {
        console.error(`❌ [${name}] Queue error:`, error.message);
    });
}

/**
 * Graceful shutdown handler
 */
async function gracefulShutdown() {
    console.log('\n🛑 Shutting down workers...');

    try {
        await reminderQueue.close();
        await smsQueue.close();
        await pdfQueue.close();
        await ackWatcherQueue.close();
        await caregiverAlertQueue.close();
        await mongoose.connection.close();
        console.log('✅ Workers shut down gracefully');
        process.exit(0);
    } catch (error) {
        console.error('❌ Error during shutdown:', error.message);
        process.exit(1);
    }
}

/**
 * Start the worker
 */
async function startWorker() {
    console.log('🚀 Starting MediBuddy Job Workers...');
    console.log(`📡 Redis: ${process.env.REDIS_URL || 'redis://localhost:6379'}`);

    await connectDatabase();

    // Setup event handlers for all queues
    setupQueueEvents(reminderQueue, 'Reminder');
    setupQueueEvents(smsQueue, 'SMS');
    setupQueueEvents(pdfQueue, 'PDF');
    setupQueueEvents(ackWatcherQueue, 'AckWatcher');
    setupQueueEvents(caregiverAlertQueue, 'CaregiverAlert');

    console.log('');
    console.log('📋 Active Queues:');
    console.log('   • Reminder Queue');
    console.log('   • SMS Queue');
    console.log('   • PDF Generation Queue');
    console.log('   • Ack Watcher Queue');
    console.log('   • Caregiver Alert Queue');
    console.log('');
    console.log('✅ Workers ready and listening for jobs...');

    // Handle shutdown signals
    process.on('SIGINT', gracefulShutdown);
    process.on('SIGTERM', gracefulShutdown);
}

startWorker().catch((error) => {
    console.error('❌ Failed to start worker:', error.message);
    process.exit(1);
});
