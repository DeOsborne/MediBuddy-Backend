/**
 * API Client
 * 
 * Centralized API client with token management and error handling.
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

class ApiClient {
    constructor() {
        this.baseUrl = API_BASE_URL;
        this.token = null;
    }

    setToken(token) {
        this.token = token;
    }

    async request(method, endpoint, options = {}) {
        const url = `${this.baseUrl}${endpoint}`;

        const headers = {
            'Content-Type': 'application/json',
            ...options.headers
        };

        if (this.token) {
            headers['Authorization'] = `Bearer ${this.token}`;
        }

        if (options.idempotencyKey) {
            headers['Idempotency-Key'] = options.idempotencyKey;
        }

        const config = {
            method,
            headers,
            ...options
        };

        if (options.body) {
            config.body = JSON.stringify(options.body);
        }

        if (options.params) {
            const searchParams = new URLSearchParams(options.params);
            const finalUrl = `${url}?${searchParams.toString()}`;
            return this.makeRequest(finalUrl, config);
        }

        return this.makeRequest(url, config);
    }

    async makeRequest(url, config) {
        try {
            const response = await fetch(url, config);

            const data = await response.json();

            if (!response.ok) {
                const error = new Error(data.error || 'Request failed');
                error.status = response.status;
                error.code = data.code;
                error.details = data.details;
                throw error;
            }

            return data;
        } catch (error) {
            if (error.name === 'TypeError' && error.message === 'Failed to fetch') {
                const networkError = new Error('Network error. Please check your connection.');
                networkError.code = 'NETWORK_ERROR';
                throw networkError;
            }
            throw error;
        }
    }

    get(endpoint, options = {}) {
        return this.request('GET', endpoint, options);
    }

    post(endpoint, body, options = {}) {
        return this.request('POST', endpoint, { ...options, body });
    }

    put(endpoint, body, options = {}) {
        return this.request('PUT', endpoint, { ...options, body });
    }

    patch(endpoint, body, options = {}) {
        return this.request('PATCH', endpoint, { ...options, body });
    }

    delete(endpoint, options = {}) {
        return this.request('DELETE', endpoint, options);
    }
}

const api = new ApiClient();

export default api;
