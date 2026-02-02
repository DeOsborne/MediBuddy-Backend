import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';

const API_BASE_URL = import.meta.env.VITE_API_URL || '';

/**
 * Hook for managing push notifications
 */
export function usePushNotifications() {
    const { isAuthenticated } = useAuth();
    const [permission, setPermission] = useState('default');
    const [isSubscribed, setIsSubscribed] = useState(false);
    const [isSupported, setIsSupported] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);

    // Check browser support
    useEffect(() => {
        const supported = 'serviceWorker' in navigator &&
            'PushManager' in window &&
            'Notification' in window;

        setIsSupported(supported);

        if (supported) {
            setPermission(Notification.permission);
        }
    }, []);

    // Check existing subscription
    useEffect(() => {
        if (!isSupported || !isAuthenticated) return;

        const checkSubscription = async () => {
            try {
                const registration = await navigator.serviceWorker.ready;
                const subscription = await registration.pushManager.getSubscription();
                setIsSubscribed(!!subscription);
            } catch (err) {
                console.error('Failed to check subscription:', err);
            }
        };

        checkSubscription();
    }, [isSupported, isAuthenticated]);

    /**
     * Request notification permission and subscribe
     */
    const subscribe = useCallback(async () => {
        if (!isSupported) {
            setError('Push notifications are not supported in this browser');
            return false;
        }

        setIsLoading(true);
        setError(null);

        try {
            // Request permission
            const permissionResult = await Notification.requestPermission();
            setPermission(permissionResult);

            if (permissionResult !== 'granted') {
                setError('Notification permission denied');
                return false;
            }

            // Get service worker registration
            const registration = await navigator.serviceWorker.ready;

            // Get VAPID public key from server
            const keyResponse = await fetch(`${API_BASE_URL}/api/push/public-key`);
            if (!keyResponse.ok) {
                throw new Error('Failed to get VAPID key');
            }

            const { publicKey } = await keyResponse.json();

            // Convert VAPID key to Uint8Array
            const vapidKey = urlBase64ToUint8Array(publicKey);

            // Subscribe to push
            const subscription = await registration.pushManager.subscribe({
                userVisibleOnly: true,
                applicationServerKey: vapidKey
            });

            // Send subscription to server
            const saveResponse = await fetch(`${API_BASE_URL}/api/push/subscribe`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('medibuddy_auth') ? JSON.parse(localStorage.getItem('medibuddy_auth')).accessToken : ''}`
                },
                body: JSON.stringify({
                    subscription: subscription.toJSON()
                })
            });

            if (!saveResponse.ok) {
                throw new Error('Failed to save subscription');
            }

            setIsSubscribed(true);
            return true;

        } catch (err) {
            console.error('Push subscription failed:', err);
            setError(err.message);
            return false;
        } finally {
            setIsLoading(false);
        }
    }, [isSupported]);

    /**
     * Unsubscribe from push notifications
     */
    const unsubscribe = useCallback(async () => {
        if (!isSupported) return false;

        setIsLoading(true);
        setError(null);

        try {
            const registration = await navigator.serviceWorker.ready;
            const subscription = await registration.pushManager.getSubscription();

            if (subscription) {
                // Unsubscribe locally
                await subscription.unsubscribe();

                // Remove from server
                await fetch(`${API_BASE_URL}/api/push/unsubscribe`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${localStorage.getItem('medibuddy_auth') ? JSON.parse(localStorage.getItem('medibuddy_auth')).accessToken : ''}`
                    }
                });
            }

            setIsSubscribed(false);
            return true;

        } catch (err) {
            console.error('Unsubscribe failed:', err);
            setError(err.message);
            return false;
        } finally {
            setIsLoading(false);
        }
    }, [isSupported]);

    /**
     * Send a test notification (for debugging)
     */
    const sendTestNotification = useCallback(async () => {
        if (!isSubscribed) return false;

        try {
            await fetch(`${API_BASE_URL}/api/push/test`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('medibuddy_auth') ? JSON.parse(localStorage.getItem('medibuddy_auth')).accessToken : ''}`
                }
            });
            return true;
        } catch (err) {
            console.error('Test notification failed:', err);
            return false;
        }
    }, [isSubscribed]);

    return {
        isSupported,
        permission,
        isSubscribed,
        isLoading,
        error,
        subscribe,
        unsubscribe,
        sendTestNotification
    };
}

/**
 * Convert VAPID key from base64 to Uint8Array
 */
function urlBase64ToUint8Array(base64String) {
    const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
    const base64 = (base64String + padding)
        .replace(/-/g, '+')
        .replace(/_/g, '/');

    const rawData = window.atob(base64);
    const outputArray = new Uint8Array(rawData.length);

    for (let i = 0; i < rawData.length; ++i) {
        outputArray[i] = rawData.charCodeAt(i);
    }

    return outputArray;
}

export default usePushNotifications;
