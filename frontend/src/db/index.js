/**
 * IndexedDB Database Manager
 * Manages offline storage for MediBuddy PWA
 */

const DB_NAME = 'medibuddy-offline';
const DB_VERSION = 1;

let db = null;

/**
 * Open or upgrade the IndexedDB database
 * @returns {Promise<IDBDatabase>}
 */
export async function openDatabase() {
    if (db) return db;

    return new Promise((resolve, reject) => {
        const request = indexedDB.open(DB_NAME, DB_VERSION);

        request.onerror = () => reject(request.error);
        request.onsuccess = () => {
            db = request.result;
            resolve(db);
        };

        request.onupgradeneeded = (event) => {
            const database = event.target.result;

            // Sync Queue - stores pending mutations for offline sync
            if (!database.objectStoreNames.contains('syncQueue')) {
                const syncStore = database.createObjectStore('syncQueue', {
                    keyPath: 'id',
                    autoIncrement: true
                });
                syncStore.createIndex('timestamp', 'timestamp', { unique: false });
                syncStore.createIndex('type', 'type', { unique: false });
                syncStore.createIndex('status', 'status', { unique: false });
            }

            // Profiles cache
            if (!database.objectStoreNames.contains('profiles')) {
                database.createObjectStore('profiles', { keyPath: '_id' });
            }

            // Medications cache
            if (!database.objectStoreNames.contains('medications')) {
                const medStore = database.createObjectStore('medications', { keyPath: '_id' });
                medStore.createIndex('profileId', 'profileId', { unique: false });
            }

            // Symptoms cache
            if (!database.objectStoreNames.contains('symptoms')) {
                const sympStore = database.createObjectStore('symptoms', { keyPath: '_id' });
                sympStore.createIndex('profileId', 'profileId', { unique: false });
                sympStore.createIndex('loggedAt', 'loggedAt', { unique: false });
            }

            // Reminders cache
            if (!database.objectStoreNames.contains('reminders')) {
                const remStore = database.createObjectStore('reminders', { keyPath: '_id' });
                remStore.createIndex('profileId', 'profileId', { unique: false });
                remStore.createIndex('scheduledTime', 'scheduledTime', { unique: false });
            }
        };
    });
}

/**
 * Get the database instance
 * @returns {Promise<IDBDatabase>}
 */
export async function getDatabase() {
    if (!db) {
        await openDatabase();
    }
    return db;
}

/**
 * Close the database connection
 */
export function closeDatabase() {
    if (db) {
        db.close();
        db = null;
    }
}

/**
 * Generic store operation helper
 */
async function withStore(storeName, mode, operation) {
    const database = await getDatabase();
    return new Promise((resolve, reject) => {
        const transaction = database.transaction(storeName, mode);
        const store = transaction.objectStore(storeName);

        const result = operation(store);

        if (result instanceof IDBRequest) {
            result.onsuccess = () => resolve(result.result);
            result.onerror = () => reject(result.error);
        } else {
            transaction.oncomplete = () => resolve(result);
            transaction.onerror = () => reject(transaction.error);
        }
    });
}

/**
 * Add an item to a store
 * @param {string} storeName
 * @param {Object} item
 * @returns {Promise<IDBValidKey>}
 */
export function addItem(storeName, item) {
    return withStore(storeName, 'readwrite', store => store.add(item));
}

/**
 * Put (upsert) an item in a store
 * @param {string} storeName
 * @param {Object} item
 * @returns {Promise<IDBValidKey>}
 */
export function putItem(storeName, item) {
    return withStore(storeName, 'readwrite', store => store.put(item));
}

/**
 * Get an item by key
 * @param {string} storeName
 * @param {IDBValidKey} key
 * @returns {Promise<Object|undefined>}
 */
export function getItem(storeName, key) {
    return withStore(storeName, 'readonly', store => store.get(key));
}

/**
 * Get all items from a store
 * @param {string} storeName
 * @returns {Promise<Array>}
 */
export function getAllItems(storeName) {
    return withStore(storeName, 'readonly', store => store.getAll());
}

/**
 * Get items by index
 * @param {string} storeName
 * @param {string} indexName
 * @param {IDBValidKey} key
 * @returns {Promise<Array>}
 */
export function getItemsByIndex(storeName, indexName, key) {
    return withStore(storeName, 'readonly', store => {
        const index = store.index(indexName);
        return index.getAll(key);
    });
}

/**
 * Delete an item by key
 * @param {string} storeName
 * @param {IDBValidKey} key
 * @returns {Promise<void>}
 */
export function deleteItem(storeName, key) {
    return withStore(storeName, 'readwrite', store => store.delete(key));
}

/**
 * Clear all items from a store
 * @param {string} storeName
 * @returns {Promise<void>}
 */
export function clearStore(storeName) {
    return withStore(storeName, 'readwrite', store => store.clear());
}

export default {
    openDatabase,
    getDatabase,
    closeDatabase,
    addItem,
    putItem,
    getItem,
    getAllItems,
    getItemsByIndex,
    deleteItem,
    clearStore
};
