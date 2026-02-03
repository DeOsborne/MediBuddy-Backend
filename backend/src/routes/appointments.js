import express from 'express';
import { auth } from '../middleware/auth.js';
import Appointment from '../models/Appointment.js';
import Profile from '../models/Profile.js';

const router = express.Router();

/**
 * @route   GET /api/appointments/:profileId
 * @desc    Get all appointments for a profile
 * @access  Private
 */
router.get('/:profileId', auth, async (req, res) => {
    try {
        const { profileId } = req.params;
        const { status, upcoming, past, limit = 20, page = 1 } = req.query;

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
        const now = new Date();

        if (upcoming === 'true') {
            query.dateTime = { $gte: now };
            query.status = { $in: ['scheduled', 'confirmed'] };
        } else if (past === 'true') {
            query.dateTime = { $lt: now };
        }

        if (status) {
            query.status = status;
        }

        const skip = (parseInt(page) - 1) * parseInt(limit);

        const [appointments, total] = await Promise.all([
            Appointment.find(query)
                .sort({ dateTime: upcoming === 'true' ? 1 : -1 })
                .skip(skip)
                .limit(parseInt(limit)),
            Appointment.countDocuments(query)
        ]);

        res.json({
            appointments,
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total,
                pages: Math.ceil(total / parseInt(limit))
            }
        });
    } catch (error) {
        console.error('Error fetching appointments:', error);
        res.status(500).json({ error: 'Failed to fetch appointments' });
    }
});

/**
 * @route   GET /api/appointments/:profileId/upcoming
 * @desc    Get upcoming appointments
 * @access  Private
 */
router.get('/:profileId/upcoming', auth, async (req, res) => {
    try {
        const { profileId } = req.params;
        const { days = 7 } = req.query;

        // Verify profile ownership
        const profile = await Profile.findOne({
            _id: profileId,
            user: req.user._id
        });

        if (!profile) {
            return res.status(404).json({ error: 'Profile not found' });
        }

        const appointments = await Appointment.getUpcoming(profileId, parseInt(days));
        res.json(appointments);
    } catch (error) {
        console.error('Error fetching upcoming appointments:', error);
        res.status(500).json({ error: 'Failed to fetch upcoming appointments' });
    }
});

/**
 * @route   GET /api/appointments/:profileId/:id
 * @desc    Get single appointment
 * @access  Private
 */
router.get('/:profileId/:id', auth, async (req, res) => {
    try {
        const { profileId, id } = req.params;

        const appointment = await Appointment.findOne({
            _id: id,
            profile: profileId,
            user: req.user._id
        });

        if (!appointment) {
            return res.status(404).json({ error: 'Appointment not found' });
        }

        res.json(appointment);
    } catch (error) {
        console.error('Error fetching appointment:', error);
        res.status(500).json({ error: 'Failed to fetch appointment' });
    }
});

/**
 * @route   POST /api/appointments/:profileId
 * @desc    Create new appointment
 * @access  Private
 */
router.post('/:profileId', auth, async (req, res) => {
    try {
        const { profileId } = req.params;
        const { doctor, title, dateTime, duration, location, type, notes, reminders } = req.body;

        // Verify profile ownership
        const profile = await Profile.findOne({
            _id: profileId,
            user: req.user._id
        });

        if (!profile) {
            return res.status(404).json({ error: 'Profile not found' });
        }

        // Validate required fields
        if (!doctor?.name || !dateTime) {
            return res.status(400).json({ error: 'Doctor name and date/time are required' });
        }

        const appointment = new Appointment({
            profile: profileId,
            user: req.user._id,
            doctor,
            title,
            dateTime: new Date(dateTime),
            duration: duration || 30,
            location,
            type: type || 'in-person',
            notes,
            reminders: reminders || [{ type: 'push', minutesBefore: 60 }]
        });

        await appointment.save();

        res.status(201).json(appointment);
    } catch (error) {
        console.error('Error creating appointment:', error);
        res.status(500).json({ error: 'Failed to create appointment' });
    }
});

/**
 * @route   PUT /api/appointments/:profileId/:id
 * @desc    Update appointment
 * @access  Private
 */
router.put('/:profileId/:id', auth, async (req, res) => {
    try {
        const { profileId, id } = req.params;
        const updates = req.body;

        const appointment = await Appointment.findOne({
            _id: id,
            profile: profileId,
            user: req.user._id
        });

        if (!appointment) {
            return res.status(404).json({ error: 'Appointment not found' });
        }

        // Update allowed fields
        const allowedUpdates = ['doctor', 'title', 'dateTime', 'duration', 'location', 'type', 'notes', 'reminders', 'status'];
        allowedUpdates.forEach(field => {
            if (updates[field] !== undefined) {
                if (field === 'dateTime') {
                    appointment[field] = new Date(updates[field]);
                } else {
                    appointment[field] = updates[field];
                }
            }
        });

        await appointment.save();
        res.json(appointment);
    } catch (error) {
        console.error('Error updating appointment:', error);
        res.status(500).json({ error: 'Failed to update appointment' });
    }
});

/**
 * @route   PATCH /api/appointments/:profileId/:id/status
 * @desc    Update appointment status
 * @access  Private
 */
router.patch('/:profileId/:id/status', auth, async (req, res) => {
    try {
        const { profileId, id } = req.params;
        const { status, notes } = req.body;

        const appointment = await Appointment.findOne({
            _id: id,
            profile: profileId,
            user: req.user._id
        });

        if (!appointment) {
            return res.status(404).json({ error: 'Appointment not found' });
        }

        const validStatuses = ['scheduled', 'confirmed', 'completed', 'cancelled', 'no-show'];
        if (!validStatuses.includes(status)) {
            return res.status(400).json({ error: `Invalid status. Valid: ${validStatuses.join(', ')}` });
        }

        appointment.status = status;
        if (notes) appointment.notes = notes;

        await appointment.save();
        res.json(appointment);
    } catch (error) {
        console.error('Error updating appointment status:', error);
        res.status(500).json({ error: 'Failed to update status' });
    }
});

/**
 * @route   DELETE /api/appointments/:profileId/:id
 * @desc    Delete appointment
 * @access  Private
 */
router.delete('/:profileId/:id', auth, async (req, res) => {
    try {
        const { profileId, id } = req.params;

        const appointment = await Appointment.findOneAndDelete({
            _id: id,
            profile: profileId,
            user: req.user._id
        });

        if (!appointment) {
            return res.status(404).json({ error: 'Appointment not found' });
        }

        res.json({ message: 'Appointment deleted', id });
    } catch (error) {
        console.error('Error deleting appointment:', error);
        res.status(500).json({ error: 'Failed to delete appointment' });
    }
});

export default router;
