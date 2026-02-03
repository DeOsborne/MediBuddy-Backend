/**
 * API Client
 * Base fetch wrapper with auth, error handling, and offline detection
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

/**
 * Get stored auth tokens
 */
function getTokens() {
    try {
        const stored = localStorage.getItem('medibuddy_auth');
        return stored ? JSON.parse(stored) : null;
    } catch {
        return null;
    }
}

/**
 * Store auth tokens
 */
export function setTokens(tokens) {
    localStorage.setItem('medibuddy_auth', JSON.stringify(tokens));
}

/**
 * Clear auth tokens
 */
export function clearTokens() {
    localStorage.removeItem('medibuddy_auth');
}

/**
 * Get authorization header
 */
function getAuthHeader() {
    const tokens = getTokens();
    return tokens?.accessToken ? { 'Authorization': `Bearer ${tokens.accessToken}` } : {};
}

/**
 * Check if we're offline
 */
export function isOffline() {
    return !navigator.onLine;
}

/**
 * API Error class
 */
export class ApiError extends Error {
    constructor(status, code, message, details = null) {
        super(message);
        this.status = status;
        this.code = code;
        this.details = details;
    }
}

/**
 * Refresh access token using refresh token
 */
async function refreshAccessToken() {
    const tokens = getTokens();
    if (!tokens?.refreshToken) {
        throw new ApiError(401, 'NO_REFRESH_TOKEN', 'No refresh token available');
    }

    const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken: tokens.refreshToken })
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
        clearTokens();
        throw new ApiError(401, 'REFRESH_FAILED', 'Failed to refresh token');
    }

    setTokens({
        accessToken: data.data.accessToken,
        refreshToken: tokens.refreshToken
    });

    return data.data.accessToken;
}

/**
 * Make an API request
 * @param {string} endpoint - API endpoint (without base URL)
 * @param {Object} options - Fetch options
 * @param {boolean} retry - Whether this is a retry after token refresh
 * @returns {Promise<any>} Response data
 */
export async function apiRequest(endpoint, options = {}, retry = true) {
    // Check offline status
    if (isOffline()) {
        throw new ApiError(0, 'OFFLINE', 'You are currently offline');
    }

    const url = `${API_BASE_URL}${endpoint}`;

    const headers = {
        'Content-Type': 'application/json',
        ...getAuthHeader(),
        ...options.headers
    };

    // Added idempotency key for mutating requests
    if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(options.method?.toUpperCase())) {
        if (!headers['Idempotency-Key']) {
            headers['Idempotency-Key'] = crypto.randomUUID();
        }
    }

    try {
        const response = await fetch(url, {
            ...options,
            headers,
            body: options.body ? JSON.stringify(options.body) : undefined
        });

        const data = await response.json();

        // Handle 401 - try token refresh
        if (response.status === 401 && retry) {
            try {
                await refreshAccessToken();
                return apiRequest(endpoint, options, false);
            } catch {
                clearTokens();
                throw new ApiError(401, 'UNAUTHORIZED', 'Session expired. Please log in again.');
            }
        }

        // Handle errors
        if (!response.ok || !data.success) {
            throw new ApiError(
                response.status,
                data.code || 'ERROR',
                data.error || 'An error occurred',
                data.details
            );
        }

        return data.data;

    } catch (error) {
        if (error instanceof ApiError) {
            throw error;
        }

        // Network error
        if (error.name === 'TypeError' && error.message === 'Failed to fetch') {
            throw new ApiError(0, 'NETWORK_ERROR', 'Unable to connect to server');
        }

        throw new ApiError(500, 'UNKNOWN', error.message);
    }
}

/**
 * GET request helper
 */
export function get(endpoint, options = {}) {
    return apiRequest(endpoint, { ...options, method: 'GET' });
}

/**
 * POST request helper
 */
export function post(endpoint, body, options = {}) {
    return apiRequest(endpoint, { ...options, method: 'POST', body });
}

/**
 * PUT request helper
 */
export function put(endpoint, body, options = {}) {
    return apiRequest(endpoint, { ...options, method: 'PUT', body });
}

/**
 * PATCH request helper
 */
export function patch(endpoint, body, options = {}) {
    return apiRequest(endpoint, { ...options, method: 'PATCH', body });
}

/**
 * DELETE request helper
 */
export function del(endpoint, options = {}) {
    return apiRequest(endpoint, { ...options, method: 'DELETE' });
}

export default {
    get,
    post,
    put,
    patch,
    del,
    setTokens,
    clearTokens,
    isOffline,
    ApiError
};
