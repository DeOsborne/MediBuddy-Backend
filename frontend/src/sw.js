/**
 * Custom Service Worker for MediBuddy
 * Extends Workbox precaching with push notification handling
 */

import { precacheAndRoute, cleanupOutdatedCaches } from 'workbox-precaching';
import { clientsClaim } from 'workbox-core';
import { registerRoute, NavigationRoute } from 'workbox-routing';
import { NetworkFirst, CacheFirst } from 'workbox-strategies';
import { ExpirationPlugin } from 'workbox-expiration';
import { CacheableResponsePlugin } from 'workbox-cacheable-response';

// Claim clients immediately
self.skipWaiting();
clientsClaim();

// Precache static assets (injected by Vite PWA plugin)
precacheAndRoute(self.__WB_MANIFEST);
cleanupOutdatedCaches();

// Cache API responses
registerRoute(
    ({ url }) => url.pathname.startsWith('/api/') || url.origin.includes('api.medibuddy'),
    new NetworkFirst({
        cacheName: 'api-cache',
        networkTimeoutSeconds: 10,
        plugins: [
            new ExpirationPlugin({
                maxEntries: 50,
                maxAgeSeconds: 60 * 60 * 24 // 1 day
            }),
            new CacheableResponsePlugin({
                statuses: [0, 200]
            })
        ]
    })
);

// Cache fonts
registerRoute(
    ({ url }) => url.origin.includes('fonts.googleapis.com') || url.origin.includes('fonts.gstatic.com'),
    new CacheFirst({
        cacheName: 'google-fonts-cache',
        plugins: [
            new ExpirationPlugin({
                maxEntries: 30,
                maxAgeSeconds: 60 * 60 * 24 * 365 // 1 year
            })
        ]
    })
);

// ============================================
// PUSH NOTIFICATION HANDLING
// ============================================

/**
 * Handle incoming push notifications
 */
self.addEventListener('push', (event) => {
    console.log('[SW] Push notification received');

    let data = {};

    try {
        data = event.data?.json() || {};
    } catch (e) {
        data = {
            title: 'MediBuddy',
            body: event.data?.text() || 'You have a notification'
        };
    }

    const { title, body, icon, badge, tag, data: notificationData, actions } = data;

    const options = {
        body: body || 'Medication reminder',
        icon: icon || '/icons/icon-192.png',
        badge: badge || '/icons/badge-72.png',
        tag: tag || 'medibuddy-notification',
        data: notificationData || {},
        vibrate: [200, 100, 200],
        requireInteraction: true, // Keep notification visible until user interacts
        actions: actions || [
            { action: 'taken', title: '✓ Taken', icon: '/icons/check.png' },
            { action: 'snooze', title: '⏰ Snooze 15m', icon: '/icons/snooze.png' },
            { action: 'skip', title: '✕ Skip', icon: '/icons/skip.png' }
        ]
    };

    event.waitUntil(
        self.registration.showNotification(title || 'MediBuddy', options)
    );
});

/**
 * Handle notification click
 */
self.addEventListener('notificationclick', (event) => {
    console.log('[SW] Notification clicked:', event.action);

    const notification = event.notification;
    const action = event.action;
    const data = notification.data || {};

    notification.close();

    // Handle different actions
    if (action === 'taken' || action === 'snooze' || action === 'skip') {
        // Send acknowledgment to API
        event.waitUntil(
            handleReminderAction(data.reminderId, data.profileId, action)
        );
    } else {
        // Default click - open the app
        event.waitUntil(
            openApp(data.url || '/')
        );
    }
});

/**
 * Handle notification close (dismissed without action)
 */
self.addEventListener('notificationclose', (event) => {
    console.log('[SW] Notification closed');
    // Could track dismissals for analytics
});

/**
 * Send reminder acknowledgment to API
 */
async function handleReminderAction(reminderId, profileId, action) {
    if (!reminderId || !profileId) {
        console.error('[SW] Missing reminder data for action');
        return openApp('/');
    }

    try {
        // Try to send to server
        const response = await fetch(`/api/profiles/${profileId}/reminders/${reminderId}/ack`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                action,
                clientTs: new Date().toISOString()
            })
        });

        if (!response.ok) {
            throw new Error('Failed to acknowledge');
        }

        // Show confirmation notification
        await self.registration.showNotification('MediBuddy', {
            body: action === 'taken' ? 'Great job! Medication marked as taken.' :
                action === 'snooze' ? 'Reminder snoozed for 15 minutes.' :
                    'Reminder skipped.',
            icon: '/icons/icon-192.png',
            tag: 'medibuddy-confirmation',
            silent: true
        });

    } catch (error) {
        console.error('[SW] Failed to send acknowledgment:', error);

        // Queue for later sync if offline
        await queueOfflineAck(reminderId, profileId, action);

        // Still open app for manual handling
        await openApp(`/reminders?pending=${reminderId}`);
    }
}

/**
 * Queue acknowledgment for background sync
 */
async function queueOfflineAck(reminderId, profileId, action) {
    try {
        // Store in IndexedDB for later sync
        const db = await openDatabase();
        const tx = db.transaction('syncQueue', 'readwrite');
        const store = tx.objectStore('syncQueue');

        await store.add({
            type: 'REMINDER_ACK',
            endpoint: `/profiles/${profileId}/reminders/${reminderId}/ack`,
            method: 'POST',
            body: { action, clientTs: new Date().toISOString() },
            status: 'pending',
            timestamp: Date.now(),
            idempotencyKey: `ack-${reminderId}-${Date.now()}`
        });

        // Register background sync
        if ('sync' in self.registration) {
            await self.registration.sync.register('reminder-ack-sync');
        }
    } catch (error) {
        console.error('[SW] Failed to queue offline ack:', error);
    }
}

/**
 * Open IndexedDB
 */
function openDatabase() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open('medibuddy-offline', 1);
        request.onerror = () => reject(request.error);
        request.onsuccess = () => resolve(request.result);
    });
}

/**
 * Open app to specific URL
 */
async function openApp(urlPath) {
    const urlToOpen = new URL(urlPath, self.location.origin).href;

    const windowClients = await self.clients.matchAll({
        type: 'window',
        includeUncontrolled: true
    });

    // Check if app is already open
    for (const client of windowClients) {
        if (client.url === urlToOpen && 'focus' in client) {
            return client.focus();
        }
    }

    // Open new window
    if (self.clients.openWindow) {
        return self.clients.openWindow(urlToOpen);
    }
}

// ============================================
// BACKGROUND SYNC
// ============================================

/**
 * Handle background sync event
 */
self.addEventListener('sync', (event) => {
    console.log('[SW] Background sync:', event.tag);

    if (event.tag === 'reminder-ack-sync') {
        event.waitUntil(syncPendingAcks());
    }
});

/**
 * Sync pending acknowledgments
 */
async function syncPendingAcks() {
    try {
        const db = await openDatabase();
        const tx = db.transaction('syncQueue', 'readonly');
        const store = tx.objectStore('syncQueue');
        const items = await store.getAll();

        for (const item of items) {
            if (item.type === 'REMINDER_ACK' && item.status === 'pending') {
                try {
                    const response = await fetch(`/api${item.endpoint}`, {
                        method: item.method,
                        headers: {
                            'Content-Type': 'application/json',
                            'Idempotency-Key': item.idempotencyKey
                        },
                        body: JSON.stringify(item.body)
                    });

                    if (response.ok) {
                        // Remove from queue
                        const deleteTx = db.transaction('syncQueue', 'readwrite');
                        await deleteTx.objectStore('syncQueue').delete(item.id);
                    }
                } catch (error) {
                    console.error('[SW] Sync failed for item:', item.id);
                }
            }
        }
    } catch (error) {
        console.error('[SW] Background sync failed:', error);
    }
}

// ============================================
// MESSAGE HANDLING
// ============================================

/**
 * Handle messages from client
 */
self.addEventListener('message', (event) => {
    console.log('[SW] Message received:', event.data);

    if (event.data?.type === 'SKIP_WAITING') {
        self.skipWaiting();
    }
});

console.log('[SW] MediBuddy Service Worker loaded');
