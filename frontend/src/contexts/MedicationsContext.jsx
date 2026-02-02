import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useProfiles } from './ProfileContext';
import * as medicationsApi from '../api/medications';
import { cacheMedications, getCachedMedications } from '../db/cache';
import { queueMutation } from '../db/syncQueue';
import { isOffline } from '../api/client';

const MedicationsContext = createContext(null);

/**
 * Medications Provider Component
 *
 * Manages medication state with offline support.
 */
export function MedicationsProvider({ children }) {
    const { activeProfile } = useProfiles();
    const [medications, setMedications] = useState([]);
    const [todayReminders, setTodayReminders] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    // Load medications when active profile changes
    useEffect(() => {
        if (activeProfile?._id) {
            loadMedications();
            loadTodayReminders();
        } else {
            setMedications([]);
            setTodayReminders([]);
            setIsLoading(false);
        }
    }, [activeProfile?._id]);

    /**
     * Load medications from API or cache
     */
    const loadMedications = useCallback(async () => {
        if (!activeProfile?._id) return;

        setIsLoading(true);
        setError(null);

        try {
            if (isOffline()) {
                const cached = await getCachedMedications(activeProfile._id);
                setMedications(cached);
            } else {
                const data = await medicationsApi.getMedications(activeProfile._id);
                setMedications(data);
                await cacheMedications(activeProfile._id, data);
            }
        } catch (err) {
            console.error('Failed to load medications:', err);
            setError(err.message);

            // Fallback to cache
            const cached = await getCachedMedications(activeProfile._id);
            setMedications(cached);
        } finally {
            setIsLoading(false);
        }
    }, [activeProfile?._id]);

    /**
     * Load today's reminders
     */
    const loadTodayReminders = useCallback(async () => {
        if (!activeProfile?._id || isOffline()) return;

        try {
            const data = await medicationsApi.getTodayReminders(activeProfile._id);
            setTodayReminders(data);
        } catch (err) {
            console.error('Failed to load reminders:', err);
        }
    }, [activeProfile?._id]);

    /**
     * Create a new medication
     */
    const createMedication = useCallback(async (medicationData) => {
        if (!activeProfile?._id) throw new Error('No active profile');

        setError(null);

        try {
            if (isOffline()) {
                // Queue for later sync
                const localId = `local_${Date.now()}`;
                const localMed = {
                    ...medicationData,
                    _id: localId,
                    profileId: activeProfile._id,
                    isLocal: true,
                    createdAt: new Date().toISOString()
                };

                setMedications(prev => [...prev, localMed]);

                await queueMutation({
                    type: 'CREATE_MEDICATION',
                    endpoint: `/profiles/${activeProfile._id}/medications`,
                    method: 'POST',
                    body: medicationData,
                    metadata: { localId }
                });

                return localMed;
            }

            const newMed = await medicationsApi.createMedication(activeProfile._id, medicationData);
            setMedications(prev => [...prev, newMed]);
            await cacheMedications(activeProfile._id, [...medications, newMed]);

            // Reload reminders to include new medication
            loadTodayReminders();

            return newMed;
        } catch (err) {
            console.error('Failed to create medication:', err);
            setError(err.message);
            throw err;
        }
    }, [activeProfile?._id, medications, loadTodayReminders]);

    /**
     * Update a medication
     */
    const updateMedication = useCallback(async (medicationId, updates) => {
        if (!activeProfile?._id) throw new Error('No active profile');

        setError(null);

        try {
            if (isOffline()) {
                // Optimistic update
                setMedications(prev => prev.map(m =>
                    m._id === medicationId ? { ...m, ...updates } : m
                ));

                await queueMutation({
                    type: 'UPDATE_MEDICATION',
                    endpoint: `/profiles/${activeProfile._id}/medications/${medicationId}`,
                    method: 'PUT',
                    body: updates
                });

                return { _id: medicationId, ...updates };
            }

            const updated = await medicationsApi.updateMedication(activeProfile._id, medicationId, updates);
            setMedications(prev => prev.map(m =>
                m._id === medicationId ? updated : m
            ));

            const updatedMeds = medications.map(m =>
                m._id === medicationId ? updated : m
            );
            await cacheMedications(activeProfile._id, updatedMeds);

            loadTodayReminders();

            return updated;
        } catch (err) {
            console.error('Failed to update medication:', err);
            setError(err.message);
            throw err;
        }
    }, [activeProfile?._id, medications, loadTodayReminders]);

    /**
     * Delete a medication
     */
    const deleteMedication = useCallback(async (medicationId) => {
        if (!activeProfile?._id) throw new Error('No active profile');

        setError(null);

        try {
            if (isOffline()) {
                setMedications(prev => prev.filter(m => m._id !== medicationId));

                await queueMutation({
                    type: 'DELETE_MEDICATION',
                    endpoint: `/profiles/${activeProfile._id}/medications/${medicationId}`,
                    method: 'DELETE',
                    body: {}
                });

                return;
            }

            await medicationsApi.deleteMedication(activeProfile._id, medicationId);

            const remaining = medications.filter(m => m._id !== medicationId);
            setMedications(remaining);
            await cacheMedications(activeProfile._id, remaining);

            loadTodayReminders();
        } catch (err) {
            console.error('Failed to delete medication:', err);
            setError(err.message);
            throw err;
        }
    }, [activeProfile?._id, medications, loadTodayReminders]);

    /**
     * Acknowledge a reminder
     */
    const acknowledgeReminder = useCallback(async (reminderId, action) => {
        if (!activeProfile?._id) throw new Error('No active profile');

        try {
            if (isOffline()) {
                // Optimistic update
                setTodayReminders(prev => prev.map(r =>
                    r._id === reminderId ? { ...r, status: 'acknowledged', action } : r
                ));

                await queueMutation({
                    type: 'REMINDER_ACK',
                    endpoint: `/profiles/${activeProfile._id}/reminders/${reminderId}/ack`,
                    method: 'POST',
                    body: { action, clientTs: new Date().toISOString() }
                });

                return;
            }

            await medicationsApi.acknowledgeReminder(activeProfile._id, reminderId, action);

            // Refresh reminders
            loadTodayReminders();
        } catch (err) {
            console.error('Failed to acknowledge reminder:', err);
            throw err;
        }
    }, [activeProfile?._id, loadTodayReminders]);

    const value = {
        medications,
        todayReminders,
        isLoading,
        error,
        loadMedications,
        loadTodayReminders,
        createMedication,
        updateMedication,
        deleteMedication,
        acknowledgeReminder
    };

    return (
        <MedicationsContext.Provider value={value}>
            {children}
        </MedicationsContext.Provider>
    );
}

/**
 * Hook to access medications context
 */
export function useMedications() {
    const context = useContext(MedicationsContext);
    if (!context) {
        throw new Error('useMedications must be used within a MedicationsProvider');
    }
    return context;
}
