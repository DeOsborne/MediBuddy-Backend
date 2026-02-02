/**
 * Appointments API Service
 * Endpoints for managing appointments
 */
import { get, post, put, patch, del } from './client';

/**
 * Get all appointments for a profile
 */
export function getAppointments(profileId, params = {}) {
    const query = new URLSearchParams(params).toString();
    return get(`/api/appointments/${profileId}${query ? `?${query}` : ''}`);
}

/**
 * Get upcoming appointments
 */
export function getUpcomingAppointments(profileId, days = 7) {
    return get(`/api/appointments/${profileId}/upcoming?days=${days}`);
}

/**
 * Get a single appointment
 */
export function getAppointment(profileId, appointmentId) {
    return get(`/api/appointments/${profileId}/${appointmentId}`);
}

/**
 * Create a new appointment
 */
export function createAppointment(profileId, data) {
    return post(`/api/appointments/${profileId}`, data);
}

/**
 * Update an appointment
 */
export function updateAppointment(profileId, appointmentId, data) {
    return put(`/api/appointments/${profileId}/${appointmentId}`, data);
}

/**
 * Update appointment status
 */
export function updateAppointmentStatus(profileId, appointmentId, status, notes = null) {
    return patch(`/api/appointments/${profileId}/${appointmentId}/status`, { status, notes });
}

/**
 * Delete an appointment
 */
export function deleteAppointment(profileId, appointmentId) {
    return del(`/api/appointments/${profileId}/${appointmentId}`);
}

export default {
    getAppointments,
    getUpcomingAppointments,
    getAppointment,
    createAppointment,
    updateAppointment,
    updateAppointmentStatus,
    deleteAppointment,
};
