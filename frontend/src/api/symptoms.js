/**
 * Symptoms API
 * Symptom logging endpoints
 */

import { get, post } from './client.js';

/**
 * Get symptom logs for a profile
 * @param {string} profileId
 * @param {Object} options
 * @param {string} options.start - Start date ISO string
 * @param {string} options.end - End date ISO string
 * @returns {Promise<Array>}
 */
export async function getSymptoms(profileId, options = {}) {
    const params = new URLSearchParams();
    if (options.start) params.append('start', options.start);
    if (options.end) params.append('end', options.end);

    const query = params.toString();
    return get(`/profiles/${profileId}/symptoms${query ? `?${query}` : ''}`);
}

/**
 * Log a symptom
 * @param {string} profileId
 * @param {Object} symptomData
 * @param {string} symptomData.symptom - Symptom name
 * @param {string} symptomData.severity - "mild", "moderate", or "severe"
 * @param {string} symptomData.notes - Optional notes
 * @param {string} symptomData.voiceNoteKey - Optional voice note S3 key
 * @returns {Promise<Object>}
 */
export async function logSymptom(profileId, symptomData) {
    return post(`/profiles/${profileId}/symptoms`, {
        ...symptomData,
        clientTs: new Date().toISOString()
    });
}

/**
 * Get common symptoms list (predefined)
 * @returns {Array<string>}
 */
export function getCommonSymptoms() {
    return [
        'Headache',
        'Fatigue',
        'Nausea',
        'Dizziness',
        'Stomach Pain',
        'Muscle Aches',
        'Fever',
        'Cough',
        'Shortness of Breath',
        'Loss of Appetite',
        'Insomnia',
        'Anxiety',
        'Joint Pain',
        'Skin Rash',
        'Other'
    ];
}

/**
 * Get symptom trends for a profile
 * @param {string} profileId
 * @param {number} days - Number of days to look back
 * @returns {Promise<Object>}
 */
export async function getSymptomTrends(profileId, days = 30) {
    const end = new Date();
    const start = new Date();
    start.setDate(start.getDate() - days);

    const symptoms = await getSymptoms(profileId, {
        start: start.toISOString(),
        end: end.toISOString()
    });

    // Group by symptom
    const trends = {};
    symptoms.forEach(log => {
        if (!trends[log.symptom]) {
            trends[log.symptom] = { count: 0, severities: [] };
        }
        trends[log.symptom].count++;
        trends[log.symptom].severities.push(log.severity);
    });

    return trends;
}

export default {
    getSymptoms,
    logSymptom,
    getCommonSymptoms,
    getSymptomTrends
};
