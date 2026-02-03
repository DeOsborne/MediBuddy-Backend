import express from 'express';
import { auth } from '../middleware/auth.js';
import HealthMetric from '../models/HealthMetric.js';
import Profile from '../models/Profile.js';

const router = express.Router();

/**
 * @route   GET /api/health-metrics/:profileId
 * @desc    Get all health metrics for a profile
 * @access  Private
 */
router.get('/:profileId', auth, async (req, res) => {
    try {
        const { profileId } = req.params;
        const { type, startDate, endDate, limit = 50 } = req.query;

        // Verify profile ownership
        const profile = await Profile.findOne({
            _id: profileId,
            user: req.user._id
        });

        if (!profile) {
            return res.status(404).json({ error: 'Profile not found' });
        }

        // Build query
        const query = { profile: profileId };

        if (type) {
            query.type = type;
        }

        if (startDate || endDate) {
            query.recordedAt = {};
            if (startDate) query.recordedAt.$gte = new Date(startDate);
            if (endDate) query.recordedAt.$lte = new Date(endDate);
        }

        const metrics = await HealthMetric.find(query)
            .sort({ recordedAt: -1 })
            .limit(parseInt(limit));

        res.json(metrics);
    } catch (error) {
        console.error('Error fetching health metrics:', error);
        res.status(500).json({ error: 'Failed to fetch health metrics' });
    }
});

/**
 * @route   GET /api/health-metrics/:profileId/latest
 * @desc    Get latest metrics of each type for a profile
 * @access  Private
 */
router.get('/:profileId/latest', auth, async (req, res) => {
    try {
        const { profileId } = req.params;

        // Verify profile ownership
        const profile = await Profile.findOne({
            _id: profileId,
            user: req.user._id
        });

        if (!profile) {
            return res.status(404).json({ error: 'Profile not found' });
        }

        // Get latest for each common type
        const types = ['steps', 'sleep', 'weight', 'heart_rate'];
        const latestMetrics = {};

        for (const type of types) {
            const metric = await HealthMetric.getLatest(profileId, type);
            if (metric) {
                latestMetrics[type] = metric;
            }
        }

        res.json(latestMetrics);
    } catch (error) {
        console.error('Error fetching latest metrics:', error);
        res.status(500).json({ error: 'Failed to fetch latest metrics' });
    }
});

/**
 * @route   GET /api/health-metrics/:profileId/trends
 * @desc    Get trend data for a metric type
 * @access  Private
 */
router.get('/:profileId/trends', auth, async (req, res) => {
    try {
        const { profileId } = req.params;
        const { type = 'steps', days = 7 } = req.query;

        // Verify profile ownership
        const profile = await Profile.findOne({
            _id: profileId,
            user: req.user._id
        });

        if (!profile) {
            return res.status(404).json({ error: 'Profile not found' });
        }

        const trends = await HealthMetric.getDailyTrend(
            profileId,
            type,
            parseInt(days)
        );

        res.json({
            type,
            days: parseInt(days),
            data: trends
        });
    } catch (error) {
        console.error('Error fetching trends:', error);
        res.status(500).json({ error: 'Failed to fetch trends' });
    }
});

/**
 * @route   POST /api/health-metrics/:profileId
 * @desc    Add a new health metric
 * @access  Private
 */
router.post('/:profileId', auth, async (req, res) => {
    try {
        const { profileId } = req.params;
        const { type, value, unit, recordedAt, notes, metadata, source } = req.body;

        // Verify profile ownership
        const profile = await Profile.findOne({
            _id: profileId,
            user: req.user._id
        });

        if (!profile) {
            return res.status(404).json({ error: 'Profile not found' });
        }

        // Validate type
        const validTypes = ['steps', 'sleep', 'weight', 'heart_rate', 'blood_pressure', 'glucose'];
        if (!validTypes.includes(type)) {
            return res.status(400).json({ error: `Invalid metric type. Valid types: ${validTypes.join(', ')}` });
        }

        // Create metric
        const metric = new HealthMetric({
            profile: profileId,
            user: req.user._id,
            type,
            value,
            unit,
            recordedAt: recordedAt ? new Date(recordedAt) : new Date(),
            notes,
            metadata,
            source: source || 'manual'
        });

        await metric.save();

        res.status(201).json(metric);
    } catch (error) {
        console.error('Error adding health metric:', error);
        res.status(500).json({ error: 'Failed to add health metric' });
    }
});

/**
 * @route   POST /api/health-metrics/:profileId/batch
 * @desc    Add multiple health metrics at once
 * @access  Private
 */
router.post('/:profileId/batch', auth, async (req, res) => {
    try {
        const { profileId } = req.params;
        const { metrics } = req.body;

        if (!Array.isArray(metrics) || metrics.length === 0) {
            return res.status(400).json({ error: 'Metrics array is required' });
        }

        // Verify profile ownership
        const profile = await Profile.findOne({
            _id: profileId,
            user: req.user._id
        });

        if (!profile) {
            return res.status(404).json({ error: 'Profile not found' });
        }

        // Prepare metrics for insertion
        const metricsToInsert = metrics.map(m => ({
            profile: profileId,
            user: req.user._id,
            type: m.type,
            value: m.value,
            unit: m.unit,
            recordedAt: m.recordedAt ? new Date(m.recordedAt) : new Date(),
            notes: m.notes,
            metadata: m.metadata,
            source: m.source || 'manual'
        }));

        const insertedMetrics = await HealthMetric.insertMany(metricsToInsert);

        res.status(201).json({
            message: `${insertedMetrics.length} metrics added`,
            metrics: insertedMetrics
        });
    } catch (error) {
        console.error('Error adding batch metrics:', error);
        res.status(500).json({ error: 'Failed to add batch metrics' });
    }
});

/**
 * @route   PUT /api/health-metrics/:id
 * @desc    Update a health metric
 * @access  Private
 */
router.put('/:id', auth, async (req, res) => {
    try {
        const { id } = req.params;
        const { value, unit, recordedAt, notes, metadata } = req.body;

        const metric = await HealthMetric.findOne({
            _id: id,
            user: req.user._id
        });

        if (!metric) {
            return res.status(404).json({ error: 'Metric not found' });
        }

        // Update fields
        if (value !== undefined) metric.value = value;
        if (unit !== undefined) metric.unit = unit;
        if (recordedAt) metric.recordedAt = new Date(recordedAt);
        if (notes !== undefined) metric.notes = notes;
        if (metadata) metric.metadata = { ...metric.metadata, ...metadata };

        await metric.save();

        res.json(metric);
    } catch (error) {
        console.error('Error updating metric:', error);
        res.status(500).json({ error: 'Failed to update metric' });
    }
});

/**
 * @route   DELETE /api/health-metrics/:id
 * @desc    Delete a health metric
 * @access  Private
 */
router.delete('/:id', auth, async (req, res) => {
    try {
        const { id } = req.params;

        const metric = await HealthMetric.findOneAndDelete({
            _id: id,
            user: req.user._id
        });

        if (!metric) {
            return res.status(404).json({ error: 'Metric not found' });
        }

        res.json({ message: 'Metric deleted', id });
    } catch (error) {
        console.error('Error deleting metric:', error);
        res.status(500).json({ error: 'Failed to delete metric' });
    }
});

export default router;
