import { openDB } from 'idb';

/**
 * IndexedDB Storage
 * 
 * Persistent storage for auth, profiles, and cached data.
 */

const DB_NAME = 'medibuddy';
const DB_VERSION = 1;

async function getDb() {
    return openDB(DB_NAME, DB_VERSION, {
        upgrade(db) {
            // Auth store
            if (!db.objectStoreNames.contains('auth')) {
                db.createObjectStore('auth');
            }

            // Profiles store
            if (!db.objectStoreNames.contains('profiles')) {
                const profileStore = db.createObjectStore('profiles', { keyPath: '_id' });
                profileStore.createIndex('ownerId', 'ownerId');
            }

            // Medications store
            if (!db.objectStoreNames.contains('medications')) {
                const medStore = db.createObjectStore('medications', { keyPath: '_id' });
                medStore.createIndex('profileId', 'profileId');
            }

            // Symptoms store
            if (!db.objectStoreNames.contains('symptoms')) {
                const symptomStore = db.createObjectStore('symptoms', { keyPath: '_id' });
                symptomStore.createIndex('profileId', 'profileId');
                symptomStore.createIndex('createdAt', 'createdAt');
            }

            // Sync queue store
            if (!db.objectStoreNames.contains('syncQueue')) {
                const syncStore = db.createObjectStore('syncQueue', { keyPath: 'idempotencyKey' });
                syncStore.createIndex('createdAt', 'createdAt');
            }

            // Settings store
            if (!db.objectStoreNames.contains('settings')) {
                db.createObjectStore('settings');
            }
        }
    });
}

// Auth storage
export async function getStoredAuth() {
    const db = await getDb();
    return db.get('auth', 'current');
}

export async function setStoredAuth(auth) {
    const db = await getDb();
    return db.put('auth', auth, 'current');
}

export async function clearStoredAuth() {
    const db = await getDb();
    return db.delete('auth', 'current');
}

// Profiles storage
export async function getStoredProfiles() {
    const db = await getDb();
    return db.getAll('profiles');
}

export async function setStoredProfile(profile) {
    const db = await getDb();
    return db.put('profiles', profile);
}

// Medications storage
export async function getStoredMedications(profileId) {
    const db = await getDb();
    const index = db.transaction('medications').store.index('profileId');
    return index.getAll(profileId);
}

export async function setStoredMedication(medication) {
    const db = await getDb();
    return db.put('medications', medication);
}

// Symptoms storage
export async function getStoredSymptoms(profileId) {
    const db = await getDb();
    const index = db.transaction('symptoms').store.index('profileId');
    return index.getAll(profileId);
}

export async function setStoredSymptom(symptom) {
    const db = await getDb();
    return db.put('symptoms', symptom);
}

// Settings storage
export async function getSetting(key) {
    const db = await getDb();
    return db.get('settings', key);
}

export async function setSetting(key, value) {
    const db = await getDb();
    return db.put('settings', value, key);
}
