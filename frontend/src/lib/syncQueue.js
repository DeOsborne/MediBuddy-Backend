import { openDB } from 'idb';

/**
 * Sync Queue
 * 
 * Manages offline operations queue for sync.
 * Per SKILL.md offline sync architecture.
 */

const DB_NAME = 'medibuddy';
const DB_VERSION = 1;
const STORE_NAME = 'syncQueue';
const SETTINGS_STORE = 'settings';

async function getDb() {
    return openDB(DB_NAME, DB_VERSION);
}

/**
 * Generate unique idempotency key
 */
export function generateIdempotencyKey() {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Add operation to sync queue
 */
export async function addToSyncQueue(operation) {
    const db = await getDb();

    const item = {
        idempotencyKey: operation.idempotencyKey || generateIdempotencyKey(),
        type: operation.type,
        payload: operation.payload,
        clientId: operation.clientId,
        clientTs: new Date().toISOString(),
        createdAt: new Date().toISOString()
    };

    await db.put(STORE_NAME, item);

    return item;
}

/**
 * Get all pending operations
 */
export async function getSyncQueue() {
    const db = await getDb();
    return db.getAll(STORE_NAME);
}

/**
 * Clear synced operations
 */
export async function clearSyncQueue(idempotencyKeys) {
    const db = await getDb();
    const tx = db.transaction(STORE_NAME, 'readwrite');

    await Promise.all(
        idempotencyKeys.map(key => tx.store.delete(key))
    );

    await tx.done;
}

/**
 * Clear all pending operations
 */
export async function clearAllSyncQueue() {
    const db = await getDb();
    await db.clear(STORE_NAME);
}

/**
 * Get last sync time
 */
export async function getLastSyncTime() {
    const db = await getDb();
    return db.get(SETTINGS_STORE, 'lastSyncTime');
}

/**
 * Set last sync time
 */
export async function setLastSyncTime(time) {
    const db = await getDb();
    return db.put(SETTINGS_STORE, time, 'lastSyncTime');
}
