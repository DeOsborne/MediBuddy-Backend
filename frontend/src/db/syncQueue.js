/**
 * Sync Queue Manager
 * Handles offline mutation queuing and sync
 */

import { addItem, getItemsByIndex, deleteItem, putItem, getAllItems } from './index.js';
import { apiRequest, isOffline } from '../api/client.js';

const SYNC_QUEUE_STORE = 'syncQueue';

/**
 * Queue statuses
 */
export const SyncStatus = {
    PENDING: 'pending',
    SYNCING: 'syncing',
    SYNCED: 'synced',
    FAILED: 'failed'
};

/**
 * Add a mutation to the sync queue
 * @param {Object} mutation
 * @param {string} mutation.type - Mutation type (e.g., 'CREATE_SYMPTOM')
 * @param {string} mutation.endpoint - API endpoint
 * @param {string} mutation.method - HTTP method
 * @param {Object} mutation.body - Request body
 * @param {Object} mutation.metadata - Additional metadata
 * @returns {Promise<number>} Queue item ID
 */
export async function queueMutation(mutation) {
    const queueItem = {
        ...mutation,
        status: SyncStatus.PENDING,
        timestamp: Date.now(),
        retryCount: 0,
        idempotencyKey: crypto.randomUUID()
    };

    const id = await addItem(SYNC_QUEUE_STORE, queueItem);
    console.log(`[SyncQueue] Queued mutation: ${mutation.type} (id: ${id})`);

    // Try to sync immediately if online
    if (!isOffline()) {
        syncQueue();
    }

    return id;
}

/**
 * Get all pending queue items
 * @returns {Promise<Array>}
 */
export async function getPendingItems() {
    return getItemsByIndex(SYNC_QUEUE_STORE, 'status', SyncStatus.PENDING);
}

/**
 * Get all queue items
 * @returns {Promise<Array>}
 */
export async function getQueueItems() {
    return getAllItems(SYNC_QUEUE_STORE);
}

/**
 * Process a single sync item
 * @param {Object} item - Queue item
 * @returns {Promise<boolean>} Success status
 */
async function processSyncItem(item) {
    try {
        // Update status to syncing
        await putItem(SYNC_QUEUE_STORE, {
            ...item,
            status: SyncStatus.SYNCING
        });

        // Make API request
        await apiRequest(item.endpoint, {
            method: item.method,
            body: item.body,
            headers: {
                'Idempotency-Key': item.idempotencyKey
            }
        });

        // Success - remove from queue
        await deleteItem(SYNC_QUEUE_STORE, item.id);
        console.log(`[SyncQueue] Synced: ${item.type} (id: ${item.id})`);

        return true;

    } catch (error) {
        console.error(`[SyncQueue] Sync failed: ${item.type}`, error.message);

        // Update with error and retry count
        await putItem(SYNC_QUEUE_STORE, {
            ...item,
            status: item.retryCount >= 3 ? SyncStatus.FAILED : SyncStatus.PENDING,
            retryCount: item.retryCount + 1,
            lastError: error.message
        });

        return false;
    }
}

/**
 * Sync all pending items in the queue
 * @returns {Promise<{synced: number, failed: number}>}
 */
let isSyncing = false;

export async function syncQueue() {
    if (isSyncing || isOffline()) {
        return { synced: 0, failed: 0 };
    }

    isSyncing = true;
    let synced = 0;
    let failed = 0;

    try {
        const pendingItems = await getPendingItems();
        console.log(`[SyncQueue] Processing ${pendingItems.length} items`);

        for (const item of pendingItems) {
            const success = await processSyncItem(item);
            if (success) {
                synced++;
            } else {
                failed++;
            }
        }

    } finally {
        isSyncing = false;
    }

    console.log(`[SyncQueue] Sync complete: ${synced} synced, ${failed} failed`);
    return { synced, failed };
}

/**
 * Clear all synced and failed items from queue
 */
export async function clearCompletedItems() {
    const items = await getQueueItems();

    for (const item of items) {
        if (item.status === SyncStatus.SYNCED || item.status === SyncStatus.FAILED) {
            await deleteItem(SYNC_QUEUE_STORE, item.id);
        }
    }
}

/**
 * Get queue statistics
 * @returns {Promise<Object>}
 */
export async function getQueueStats() {
    const items = await getQueueItems();

    return {
        total: items.length,
        pending: items.filter(i => i.status === SyncStatus.PENDING).length,
        syncing: items.filter(i => i.status === SyncStatus.SYNCING).length,
        failed: items.filter(i => i.status === SyncStatus.FAILED).length
    };
}

/**
 * Retry failed items
 */
export async function retryFailedItems() {
    const items = await getQueueItems();

    for (const item of items) {
        if (item.status === SyncStatus.FAILED) {
            await putItem(SYNC_QUEUE_STORE, {
                ...item,
                status: SyncStatus.PENDING,
                retryCount: 0
            });
        }
    }

    // Trigger sync
    return syncQueue();
}

// Listen for online event to trigger sync
if (typeof window !== 'undefined') {
    window.addEventListener('online', () => {
        console.log('[SyncQueue] Back online - syncing...');
        syncQueue();
    });
}

export default {
    queueMutation,
    getPendingItems,
    getQueueItems,
    syncQueue,
    clearCompletedItems,
    getQueueStats,
    retryFailedItems,
    SyncStatus
};
