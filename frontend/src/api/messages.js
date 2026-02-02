/**
 * Messages API Service
 * Endpoints for caregiver communication
 */
import { get, post, patch, del } from './client';

/**
 * Get user's conversations
 */
export function getConversations(limit = 20) {
    return get(`/api/messages/conversations?limit=${limit}`);
}

/**
 * Get unread message count
 */
export function getUnreadCount() {
    return get('/api/messages/unread');
}

/**
 * Get messages in a conversation
 */
export function getConversation(conversationId, page = 1, limit = 50) {
    return get(`/api/messages/conversation/${conversationId}?page=${page}&limit=${limit}`);
}

/**
 * Send a new message
 */
export function sendMessage(recipientId, content, options = {}) {
    return post('/api/messages', {
        recipientId,
        content,
        profileId: options.profileId,
        type: options.type || 'text',
        metadata: options.metadata,
        replyTo: options.replyTo,
    });
}

/**
 * Send a system message (medication update, symptom alert, etc.)
 */
export function sendSystemMessage(recipientId, type, metadata, profileId = null) {
    return post('/api/messages/system', {
        recipientId,
        type,
        metadata,
        profileId,
    });
}

/**
 * Mark conversation as read
 */
export function markAsRead(conversationId) {
    return patch(`/api/messages/conversation/${conversationId}/read`);
}

/**
 * Delete a message
 */
export function deleteMessage(messageId) {
    return del(`/api/messages/${messageId}`);
}

export default {
    getConversations,
    getUnreadCount,
    getConversation,
    sendMessage,
    sendSystemMessage,
    markAsRead,
    deleteMessage,
};
