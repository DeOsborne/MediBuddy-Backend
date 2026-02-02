/**
 * Health Metrics API Service
 * Endpoints for Steps, Sleep, Weight tracking
 */
import { get, post, put, del } from './client';

/**
 * Get all health metrics for a profile
 */
export function getHealthMetrics(profileId, params = {}) {
    const query = new URLSearchParams(params).toString();
    return get(`/api/health-metrics/${profileId}${query ? `?${query}` : ''}`);
}

/**
 * Get latest metric by type
 */
export function getLatestMetric(profileId, type = null) {
    return get(`/api/health-metrics/${profileId}/latest${type ? `?type=${type}` : ''}`);
}

/**
 * Get trend data for charts
 */
export function getMetricTrends(profileId, type, period = 'week') {
    return get(`/api/health-metrics/${profileId}/trends?type=${type}&period=${period}`);
}

/**
 * Create a new health metric entry
 */
export function createMetric(profileId, data) {
    return post(`/api/health-metrics/${profileId}`, data);
}

/**
 * Create multiple metric entries at once
 */
export function createMetricsBatch(profileId, metrics) {
    return post(`/api/health-metrics/${profileId}/batch`, { metrics });
}

/**
 * Update a health metric
 */
export function updateMetric(profileId, metricId, data) {
    return put(`/api/health-metrics/${profileId}/${metricId}`, data);
}

/**
 * Delete a health metric
 */
export function deleteMetric(profileId, metricId) {
    return del(`/api/health-metrics/${profileId}/${metricId}`);
}

export default {
    getHealthMetrics,
    getLatestMetric,
    getMetricTrends,
    createMetric,
    createMetricsBatch,
    updateMetric,
    deleteMetric,
};
