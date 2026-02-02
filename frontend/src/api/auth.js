/**
 * Auth API
 * Authentication endpoints
 */

import { post, setTokens, clearTokens } from './client.js';

/**
 * Request OTP for phone number
 * @param {string} phone - Phone number in E.164 format
 * @returns {Promise<{requestId: string}>}
 */
export async function requestOtp(phone) {
    return post('/auth/otp', { phone });
}

/**
 * Verify OTP and get tokens
 * @param {string} requestId - OTP request ID
 * @param {string} otp - OTP code
 * @returns {Promise<{accessToken: string, refreshToken: string, user: Object}>}
 */
export async function verifyOtp(requestId, otp) {
    const result = await post('/auth/verify', { requestId, otp });

    // Store tokens
    setTokens({
        accessToken: result.accessToken,
        refreshToken: result.refreshToken
    });

    return result;
}

/**
 * Logout - revoke refresh token
 */
export async function logout() {
    try {
        await post('/auth/logout', {});
    } finally {
        clearTokens();
    }
}

/**
 * Accept consent
 * @param {string} version - Consent version
 */
export async function acceptConsent(version) {
    return post('/auth/consent', { version });
}

export default {
    requestOtp,
    verifyOtp,
    logout,
    acceptConsent
};
