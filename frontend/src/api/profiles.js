/**
 * Profiles API
 * Profile management endpoints
 */

import { get, post, put, del } from './client.js';

/**
 * Get all profiles for the current user
 * @returns {Promise<Array>}
 */
export async function getProfiles() {
    return get('/profiles');
}

/**
 * Get a single profile by ID
 * @param {string} profileId
 * @returns {Promise<Object>}
 */
export async function getProfile(profileId) {
    return get(`/profiles/${profileId}`);
}

/**
 * Create a new profile
 * @param {Object} profileData
 * @returns {Promise<Object>}
 */
export async function createProfile(profileData) {
    return post('/profiles', profileData);
}

/**
 * Update a profile
 * @param {string} profileId
 * @param {Object} updates
 * @returns {Promise<Object>}
 */
export async function updateProfile(profileId, updates) {
    return put(`/profiles/${profileId}`, updates);
}

/**
 * Delete a profile (soft delete)
 * @param {string} profileId
 */
export async function deleteProfile(profileId) {
    return del(`/profiles/${profileId}`);
}

export default {
    getProfiles,
    getProfile,
    createProfile,
    updateProfile,
    deleteProfile
};
