import { createContext, useContext, useState, useCallback } from 'react';
import { useProfiles } from './ProfileContext';
import * as symptomsApi from '../api/symptoms';
import { cacheSymptoms, getCachedSymptoms, addLocalSymptom } from '../db/cache';
import { queueMutation } from '../db/syncQueue';
import { isOffline } from '../api/client';

const SymptomsContext = createContext(null);

/**
 * Symptoms Provider Component
 *
 * Manages symptom logging with offline support.
 */
export function SymptomsProvider({ children }) {
    const { activeProfile } = useProfiles();
    const [symptoms, setSymptoms] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);

    /**
     * Load symptoms for a date range
     */
    const loadSymptoms = useCallback(async (options = {}) => {
        if (!activeProfile?._id) return [];

        setIsLoading(true);
        setError(null);

        try {
            if (isOffline()) {
                const cached = await getCachedSymptoms(activeProfile._id);
                setSymptoms(cached);
                return cached;
            }

            const data = await symptomsApi.getSymptoms(activeProfile._id, options);
            setSymptoms(data);
            await cacheSymptoms(activeProfile._id, data);

            return data;
        } catch (err) {
            console.error('Failed to load symptoms:', err);
            setError(err.message);

            const cached = await getCachedSymptoms(activeProfile._id);
            setSymptoms(cached);
            return cached;
        } finally {
            setIsLoading(false);
        }
    }, [activeProfile?._id]);

    /**
     * Log a new symptom
     */
    const logSymptom = useCallback(async (symptomData) => {
        if (!activeProfile?._id) throw new Error('No active profile');

        setError(null);

        try {
            if (isOffline()) {
                // Add locally with temporary ID
                const localSymptom = {
                    ...symptomData,
                    profileId: activeProfile._id,
                    loggedAt: new Date().toISOString(),
                    isLocal: true
                };

                const localId = await addLocalSymptom(localSymptom);
                const withId = { ...localSymptom, _id: localId };

                setSymptoms(prev => [withId, ...prev]);

                await queueMutation({
                    type: 'LOG_SYMPTOM',
                    endpoint: `/profiles/${activeProfile._id}/symptoms`,
                    method: 'POST',
                    body: {
                        ...symptomData,
                        clientTs: new Date().toISOString()
                    },
                    metadata: { localId }
                });

                return withId;
            }

            const newSymptom = await symptomsApi.logSymptom(activeProfile._id, symptomData);
            setSymptoms(prev => [newSymptom, ...prev]);
            await cacheSymptoms(activeProfile._id, [newSymptom, ...symptoms]);

            return newSymptom;
        } catch (err) {
            console.error('Failed to log symptom:', err);
            setError(err.message);
            throw err;
        }
    }, [activeProfile?._id, symptoms]);

    /**
     * Get common symptom suggestions
     */
    const getCommonSymptoms = useCallback(() => {
        return symptomsApi.getCommonSymptoms();
    }, []);

    /**
     * Get symptom trends
     */
    const getTrends = useCallback(async (days = 30) => {
        if (!activeProfile?._id) return {};

        try {
            return await symptomsApi.getSymptomTrends(activeProfile._id, days);
        } catch (err) {
            console.error('Failed to get trends:', err);
            return {};
        }
    }, [activeProfile?._id]);

    const value = {
        symptoms,
        isLoading,
        error,
        loadSymptoms,
        logSymptom,
        getCommonSymptoms,
        getTrends
    };

    return (
        <SymptomsContext.Provider value={value}>
            {children}
        </SymptomsContext.Provider>
    );
}

/**
 * Hook to access symptoms context
 */
export function useSymptoms() {
    const context = useContext(SymptomsContext);
    if (!context) {
        throw new Error('useSymptoms must be used within a SymptomsProvider');
    }
    return context;
}
