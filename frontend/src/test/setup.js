/**
 * Test setup file for Vitest
 * Provides browser-like environment globals
 */

import { vi } from 'vitest';

// Mock localStorage
const localStorageMock = {
    getItem: vi.fn(),
    setItem: vi.fn(),
    removeItem: vi.fn(),
    clear: vi.fn(),
    length: 0,
    key: vi.fn()
};

Object.defineProperty(global, 'localStorage', {
    value: localStorageMock,
    writable: true
});

// Mock sessionStorage
Object.defineProperty(global, 'sessionStorage', {
    value: localStorageMock,
    writable: true
});

// Mock fetch
global.fetch = vi.fn();

// Mock matchMedia
Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn().mockImplementation(query => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn()
    }))
});

// Mock IntersectionObserver
class MockIntersectionObserver {
    constructor() {
        this.observe = vi.fn();
        this.unobserve = vi.fn();
        this.disconnect = vi.fn();
    }
}

global.IntersectionObserver = MockIntersectionObserver;

// Mock navigator.serviceWorker
Object.defineProperty(navigator, 'serviceWorker', {
    value: {
        register: vi.fn().mockResolvedValue(undefined),
        ready: Promise.resolve({
            pushManager: {
                subscribe: vi.fn(),
                getSubscription: vi.fn().mockResolvedValue(null)
            }
        })
    },
    writable: true
});

// Mock indexedDB
import 'fake-indexeddb/auto';
