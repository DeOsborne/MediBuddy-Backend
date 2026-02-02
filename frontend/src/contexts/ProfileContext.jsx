import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext';
import * as profilesApi from '../api/profiles';
import { cacheProfiles, getCachedProfiles } from '../db/cache';
import { isOffline } from '../api/client';

const ProfileContext = createContext(null);

/**
 * Profile Provider Component
 *
 * Manages profile state with offline support.
 */
export function ProfileProvider({ children }) {
    const { isAuthenticated } = useAuth();
    const [profiles, setProfiles] = useState([]);
    const [activeProfile, setActiveProfile] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    // Load profiles on auth change
    useEffect(() => {
        if (isAuthenticated) {
            loadProfiles();
        } else {
            setProfiles([]);
            setActiveProfile(null);
            setIsLoading(false);
        }
    }, [isAuthenticated]);

    /**
     * Load profiles from API or cache
     */
    const loadProfiles = useCallback(async () => {
        setIsLoading(true);
        setError(null);

        try {
            if (isOffline()) {
                // Load from cache when offline
                const cached = await getCachedProfiles();
                setProfiles(cached);

                // Restore active profile
                const activeId = localStorage.getItem('medibuddy_active_profile');
                if (activeId) {
                    const active = cached.find(p => p._id === activeId);
                    setActiveProfile(active || cached[0] || null);
                } else {
                    setActiveProfile(cached[0] || null);
                }
            } else {
                // Fetch from API
                const data = await profilesApi.getProfiles();
                setProfiles(data);

                // Cache for offline use
                await cacheProfiles(data);

                // Restore active profile
                const activeId = localStorage.getItem('medibuddy_active_profile');
                if (activeId) {
                    const active = data.find(p => p._id === activeId);
                    setActiveProfile(active || data[0] || null);
                } else {
                    setActiveProfile(data[0] || null);
                }
            }
        } catch (err) {
            console.error('Failed to load profiles:', err);
            setError(err.message);

            // Fallback to cache on error
            const cached = await getCachedProfiles();
            if (cached.length > 0) {
                setProfiles(cached);
                setActiveProfile(cached[0]);
            }
        } finally {
            setIsLoading(false);
        }
    }, []);

    /**
     * Switch active profile
     */
    const switchProfile = useCallback((profileId) => {
        const profile = profiles.find(p => p._id === profileId);
        if (profile) {
            setActiveProfile(profile);
            localStorage.setItem('medibuddy_active_profile', profileId);
        }
    }, [profiles]);

    /**
     * Create a new profile
     */
    const createProfile = useCallback(async (profileData) => {
        setError(null);

        try {
            const newProfile = await profilesApi.createProfile(profileData);

            setProfiles(prev => [...prev, newProfile]);

            // Cache updated profiles
            await cacheProfiles([...profiles, newProfile]);

            // Switch to new profile if it's the first one
            if (profiles.length === 0) {
                setActiveProfile(newProfile);
                localStorage.setItem('medibuddy_active_profile', newProfile._id);
            }

            return newProfile;
        } catch (err) {
            console.error('Failed to create profile:', err);
            setError(err.message);
            throw err;
        }
    }, [profiles]);

    /**
     * Update a profile
     */
    const updateProfile = useCallback(async (profileId, updates) => {
        setError(null);

        try {
            const updated = await profilesApi.updateProfile(profileId, updates);

            setProfiles(prev => prev.map(p =>
                p._id === profileId ? updated : p
            ));

            // Update active profile if it's the one being updated
            if (activeProfile?._id === profileId) {
                setActiveProfile(updated);
            }

            // Cache updated profiles
            const updatedProfiles = profiles.map(p =>
                p._id === profileId ? updated : p
            );
            await cacheProfiles(updatedProfiles);

            return updated;
        } catch (err) {
            console.error('Failed to update profile:', err);
            setError(err.message);
            throw err;
        }
    }, [profiles, activeProfile]);

    /**
     * Delete a profile
     */
    const deleteProfile = useCallback(async (profileId) => {
        setError(null);

        try {
            await profilesApi.deleteProfile(profileId);

            const remaining = profiles.filter(p => p._id !== profileId);
            setProfiles(remaining);

            // Switch active profile if needed
            if (activeProfile?._id === profileId) {
                const next = remaining[0] || null;
                setActiveProfile(next);
                if (next) {
                    localStorage.setItem('medibuddy_active_profile', next._id);
                } else {
                    localStorage.removeItem('medibuddy_active_profile');
                }
            }

            // Cache updated profiles
            await cacheProfiles(remaining);

        } catch (err) {
            console.error('Failed to delete profile:', err);
            setError(err.message);
            throw err;
        }
    }, [profiles, activeProfile]);

    const value = {
        profiles,
        activeProfile,
        isLoading,
        error,
        loadProfiles,
        switchProfile,
        createProfile,
        updateProfile,
        deleteProfile
    };

    return (
        <ProfileContext.Provider value={value}>
            {children}
        </ProfileContext.Provider>
    );
}

/**
 * Hook to access profile context
 */
export function useProfiles() {
    const context = useContext(ProfileContext);
    if (!context) {
        throw new Error('useProfiles must be used within a ProfileProvider');
    }
    return context;
}
