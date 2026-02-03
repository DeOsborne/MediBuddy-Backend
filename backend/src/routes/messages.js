import express from 'express';
import { auth } from '../middleware/auth.js';
import Message from '../models/Message.js';

const router = express.Router();

/**
 * @route   GET /api/messages/conversations
 * @desc    Get user's conversations
 * @access  Private
 */
router.get('/conversations', auth, async (req, res) => {
    try {
        const { limit = 20 } = req.query;

        const conversations = await Message.getRecentConversations(
            req.user._id,
            parseInt(limit)
        );

        res.json(conversations);
    } catch (error) {
        console.error('Error fetching conversations:', error);
        res.status(500).json({ error: 'Failed to fetch conversations' });
    }
});

/**
 * @route   GET /api/messages/unread
 * @desc    Get unread message count
 * @access  Private
 */
router.get('/unread', auth, async (req, res) => {
    try {
        const count = await Message.getUnreadCount(req.user._id);
        res.json({ unreadCount: count });
    } catch (error) {
        console.error('Error fetching unread count:', error);
        res.status(500).json({ error: 'Failed to fetch unread count' });
    }
});

/**
 * @route   GET /api/messages/conversation/:conversationId
 * @desc    Get messages in a conversation
 * @access  Private
 */
router.get('/conversation/:conversationId', auth, async (req, res) => {
    try {
        const { conversationId } = req.params;
        const { page = 1, limit = 50 } = req.query;

        const messages = await Message.getConversation(
            conversationId,
            parseInt(page),
            parseInt(limit)
        );

        // Mark as read
        await Message.markAsRead(conversationId, req.user._id);

        res.json({
            messages,
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit)
            }
        });
    } catch (error) {
        console.error('Error fetching messages:', error);
        res.status(500).json({ error: 'Failed to fetch messages' });
    }
});

/**
 * @route   POST /api/messages
 * @desc    Send a new message
 * @access  Private
 */
router.post('/', auth, async (req, res) => {
    try {
        const { recipientId, profileId, content, type, metadata, replyTo } = req.body;

        if (!recipientId || !content) {
            return res.status(400).json({ error: 'Recipient and content are required' });
        }

        // Get or create conversation
        const conversationId = await Message.getOrCreateConversation(
            [req.user._id, recipientId],
            profileId
        );

        const message = new Message({
            conversationId,
            participants: [
                { user: req.user._id, role: 'patient' },
                { user: recipientId, role: 'caregiver' }
            ],
            profile: profileId,
            sender: req.user._id,
            content,
            type: type || 'text',
            metadata,
            replyTo,
            readBy: [{ user: req.user._id }]
        });

        await message.save();
        await message.populate('sender', 'name avatar');

        res.status(201).json(message);
    } catch (error) {
        console.error('Error sending message:', error);
        res.status(500).json({ error: 'Failed to send message' });
    }
});

/**
 * @route   POST /api/messages/system
 * @desc    Create a system message (medication update, symptom alert, etc.)
 * @access  Private
 */
router.post('/system', auth, async (req, res) => {
    try {
        const { recipientId, profileId, type, metadata } = req.body;

        if (!recipientId || !type) {
            return res.status(400).json({ error: 'Recipient and type are required' });
        }

        // Generate content based on type
        let content;
        switch (type) {
            case 'medication_update':
                const { name, action } = metadata?.medication || {};
                content = `Medication update: ${name} was ${action}`;
                break;
            case 'symptom_alert':
                const { name: symptomName, severity } = metadata?.symptom || {};
                content = `Symptom alert: ${symptomName} logged with severity ${severity}/5`;
                break;
            case 'summary_shared':
                content = 'A health summary has been shared with you';
                break;
            default:
                content = 'System notification';
        }

        const conversationId = await Message.getOrCreateConversation(
            [req.user._id, recipientId],
            profileId
        );

        const message = new Message({
            conversationId,
            participants: [
                { user: req.user._id },
                { user: recipientId }
            ],
            profile: profileId,
            sender: req.user._id,
            content,
            type,
            metadata,
            readBy: [{ user: req.user._id }]
        });

        await message.save();
        res.status(201).json(message);
    } catch (error) {
        console.error('Error creating system message:', error);
        res.status(500).json({ error: 'Failed to create system message' });
    }
});

/**
 * @route   PATCH /api/messages/conversation/:conversationId/read
 * @desc    Mark conversation as read
 * @access  Private
 */
router.patch('/conversation/:conversationId/read', auth, async (req, res) => {
    try {
        const { conversationId } = req.params;

        await Message.markAsRead(conversationId, req.user._id);

        res.json({ message: 'Marked as read' });
    } catch (error) {
        console.error('Error marking as read:', error);
        res.status(500).json({ error: 'Failed to mark as read' });
    }
});

/**
 * @route   DELETE /api/messages/:id
 * @desc    Delete a message (soft delete - marks as deleted)
 * @access  Private
 */
router.delete('/:id', auth, async (req, res) => {
    try {
        const { id } = req.params;

        const message = await Message.findOne({
            _id: id,
            sender: req.user._id
        });

        if (!message) {
            return res.status(404).json({ error: 'Message not found' });
        }

        // Soft delete by updating content
        message.content = '[Message deleted]';
        message.metadata = {};
        await message.save();

        res.json({ message: 'Message deleted', id });
    } catch (error) {
        console.error('Error deleting message:', error);
        res.status(500).json({ error: 'Failed to delete message' });
    }
});

export default router;
