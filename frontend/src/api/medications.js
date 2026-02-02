/**
 * Medications API
 * Medication management endpoints
 */

import { get, post, put, del } from './client.js';

/**
 * Get all medications for a profile
 * @param {string} profileId
 * @returns {Promise<Array>}
 */
export async function getMedications(profileId) {
    return get(`/profiles/${profileId}/medications`);
}

/**
 * Get a single medication
 * @param {string} profileId
 * @param {string} medicationId
 * @returns {Promise<Object>}
 */
export async function getMedication(profileId, medicationId) {
    return get(`/profiles/${profileId}/medications/${medicationId}`);
}

/**
 * Create a new medication
 * @param {string} profileId
 * @param {Object} medicationData
 * @param {string} medicationData.name - Medication name
 * @param {string} medicationData.dosage - Dosage info
 * @param {Array<string>} medicationData.times - Reminder times ["08:00", "20:00"]
 * @param {Array<string>} medicationData.channels - ["push", "sms"]
 * @returns {Promise<Object>}
 */
export async function createMedication(profileId, medicationData) {
    return post(`/profiles/${profileId}/medications`, medicationData);
}

/**
 * Update a medication
 * @param {string} profileId
 * @param {string} medicationId
 * @param {Object} updates
 * @returns {Promise<Object>}
 */
export async function updateMedication(profileId, medicationId, updates) {
    return put(`/profiles/${profileId}/medications/${medicationId}`, updates);
}

/**
 * Delete a medication (soft delete)
 * @param {string} profileId
 * @param {string} medicationId
 */
export async function deleteMedication(profileId, medicationId) {
    return del(`/profiles/${profileId}/medications/${medicationId}`);
}

/**
 * Acknowledge a reminder
 * @param {string} profileId
 * @param {string} reminderId
 * @param {string} action - "taken", "snooze", or "skip"
 * @returns {Promise<Object>}
 */
export async function acknowledgeReminder(profileId, reminderId, action) {
    return post(`/profiles/${profileId}/reminders/${reminderId}/ack`, {
        action,
        clientTs: new Date().toISOString()
    });
}

/**
 * Get today's reminders for a profile
 * @param {string} profileId
 * @returns {Promise<Array>}
 */
export async function getTodayReminders(profileId) {
    const today = new Date().toISOString().split('T')[0];
    return get(`/profiles/${profileId}/reminders?date=${today}`);
}

export default {
    getMedications,
    getMedication,
    createMedication,
    updateMedication,
    deleteMedication,
    acknowledgeReminder,
    getTodayReminders
};
