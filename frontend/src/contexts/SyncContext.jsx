import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext';
import { getSyncQueue, clearSyncQueue, getLastSyncTime, setLastSyncTime } from '../lib/syncQueue';
import api from '../lib/api';

const SyncContext = createContext(null);

/**
 * Sync Provider Component
 * 
 * Manages offline sync state and provides sync methods.
 * Per SKILL.md offline-first architecture.
 */
export function SyncProvider({ children }) {
    const { isAuthenticated } = useAuth();
    const [isSyncing, setIsSyncing] = useState(false);
    const [pendingCount, setPendingCount] = useState(0);
    const [lastSynced, setLastSynced] = useState(null);
    const [isOnline, setIsOnline] = useState(navigator.onLine);

    // Monitor online status
    useEffect(() => {
        const handleOnline = () => setIsOnline(true);
        const handleOffline = () => setIsOnline(false);

        window.addEventListener('online', handleOnline);
        window.addEventListener('offline', handleOffline);

        return () => {
            window.removeEventListener('online', handleOnline);
            window.removeEventListener('offline', handleOffline);
        };
    }, []);

    // Sync when coming online
    useEffect(() => {
        if (isOnline && isAuthenticated && pendingCount > 0) {
            sync();
        }
    }, [isOnline, isAuthenticated, pendingCount]);

    // Load initial sync state
    useEffect(() => {
        const loadSyncState = async () => {
            const queue = await getSyncQueue();
            setPendingCount(queue.length);

            const lastSync = await getLastSyncTime();
            setLastSynced(lastSync);
        };

        loadSyncState();
    }, []);

    /**
     * Sync pending operations with server
     */
    const sync = useCallback(async () => {
        if (isSyncing || !isOnline || !isAuthenticated) {
            return;
        }

        setIsSyncing(true);

        try {
            const queue = await getSyncQueue();

            if (queue.length === 0) {
                return;
            }

            // Send batch to server
            const response = await api.post('/sync/batch', {
                operations: queue.map(item => ({
                    type: item.type,
                    payload: item.payload,
                    idempotencyKey: item.idempotencyKey,
                    clientId: item.clientId,
                    clientTs: item.clientTs
                }))
            });

            // Clear successful operations
            const successIds = response.data.results
                .filter(r => r.status === 'created' || r.status === 'duplicate' || r.status === 'updated')
                .map(r => r.idempotencyKey);

            await clearSyncQueue(successIds);

            // Update pending count
            const remaining = await getSyncQueue();
            setPendingCount(remaining.length);

            // Update last sync time
            const now = new Date().toISOString();
            await setLastSyncTime(now);
            setLastSynced(now);

        } catch (error) {
            console.error('Sync failed:', error);
        } finally {
            setIsSyncing(false);
        }
    }, [isSyncing, isOnline, isAuthenticated]);

    /**
     * Fetch server changes since last sync
     */
    const fetchChanges = useCallback(async () => {
        if (!isOnline || !isAuthenticated || !lastSynced) {
            return [];
        }

        try {
            const response = await api.get('/sync/changes', {
                params: { since: lastSynced }
            });

            return response.data.changes;
        } catch (error) {
            console.error('Failed to fetch changes:', error);
            return [];
        }
    }, [isOnline, isAuthenticated, lastSynced]);

    /**
     * Update pending count when queue changes
     */
    const updatePendingCount = useCallback(async () => {
        const queue = await getSyncQueue();
        setPendingCount(queue.length);
    }, []);

    const value = {
        isSyncing,
        pendingCount,
        lastSynced,
        isOnline,
        sync,
        fetchChanges,
        updatePendingCount
    };

    return (
        <SyncContext.Provider value={value}>
            {children}
        </SyncContext.Provider>
    );
}

/**
 * Hook to access sync context
 */
export function useSync() {
    const context = useContext(SyncContext);
    if (!context) {
        throw new Error('useSync must be used within a SyncProvider');
    }
    return context;
}
