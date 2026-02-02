/**
 * Offline Cache Manager
 * Caches API responses for offline access
 */

import {
    putItem,
    getItem,
    getAllItems,
    getItemsByIndex,
    deleteItem,
    clearStore
} from './index.js';

/**
 * Cache profiles
 * @param {Array} profiles
 */
export async function cacheProfiles(profiles) {
    for (const profile of profiles) {
        await putItem('profiles', profile);
    }
}

/**
 * Get cached profiles
 * @returns {Promise<Array>}
 */
export async function getCachedProfiles() {
    return getAllItems('profiles');
}

/**
 * Get a cached profile by ID
 * @param {string} profileId
 * @returns {Promise<Object|undefined>}
 */
export async function getCachedProfile(profileId) {
    return getItem('profiles', profileId);
}

/**
 * Cache medications for a profile
 * @param {string} profileId
 * @param {Array} medications
 */
export async function cacheMedications(profileId, medications) {
    for (const med of medications) {
        await putItem('medications', { ...med, profileId });
    }
}

/**
 * Get cached medications for a profile
 * @param {string} profileId
 * @returns {Promise<Array>}
 */
export async function getCachedMedications(profileId) {
    return getItemsByIndex('medications', 'profileId', profileId);
}

/**
 * Cache symptoms for a profile
 * @param {string} profileId
 * @param {Array} symptoms
 */
export async function cacheSymptoms(profileId, symptoms) {
    for (const symptom of symptoms) {
        await putItem('symptoms', { ...symptom, profileId });
    }
}

/**
 * Get cached symptoms for a profile
 * @param {string} profileId
 * @returns {Promise<Array>}
 */
export async function getCachedSymptoms(profileId) {
    return getItemsByIndex('symptoms', 'profileId', profileId);
}

/**
 * Cache reminders for a profile
 * @param {string} profileId
 * @param {Array} reminders
 */
export async function cacheReminders(profileId, reminders) {
    for (const reminder of reminders) {
        await putItem('reminders', { ...reminder, profileId });
    }
}

/**
 * Get cached reminders for a profile
 * @param {string} profileId
 * @returns {Promise<Array>}
 */
export async function getCachedReminders(profileId) {
    return getItemsByIndex('reminders', 'profileId', profileId);
}

/**
 * Add a locally created symptom (optimistic update)
 * @param {string} profileId
 * @param {Object} symptom
 */
export async function addLocalSymptom(symptom) {
    // Use a temporary ID for local items
    const localId = `local_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    await putItem('symptoms', {
        ...symptom,
        _id: localId,
        isLocal: true
    });
    return localId;
}

/**
 * Update a local item with server response
 * @param {string} storeName
 * @param {string} localId
 * @param {Object} serverItem
 */
export async function replaceLocalWithServer(storeName, localId, serverItem) {
    await deleteItem(storeName, localId);
    await putItem(storeName, serverItem);
}

/**
 * Clear all cached data
 */
export async function clearAllCaches() {
    await clearStore('profiles');
    await clearStore('medications');
    await clearStore('symptoms');
    await clearStore('reminders');
}

/**
 * Get cache statistics
 * @returns {Promise<Object>}
 */
export async function getCacheStats() {
    const [profiles, medications, symptoms, reminders] = await Promise.all([
        getAllItems('profiles'),
        getAllItems('medications'),
        getAllItems('symptoms'),
        getAllItems('reminders')
    ]);

    return {
        profiles: profiles.length,
        medications: medications.length,
        symptoms: symptoms.length,
        reminders: reminders.length,
        total: profiles.length + medications.length + symptoms.length + reminders.length
    };
}

export default {
    cacheProfiles,
    getCachedProfiles,
    getCachedProfile,
    cacheMedications,
    getCachedMedications,
    cacheSymptoms,
    getCachedSymptoms,
    cacheReminders,
    getCachedReminders,
    addLocalSymptom,
    replaceLocalWithServer,
    clearAllCaches,
    getCacheStats
};
