/**
 * Summaries API
 * Consultation summary endpoints
 */

import { get, post } from './client.js';

/**
 * Get summaries for a profile
 * @param {string} profileId
 * @returns {Promise<Array>}
 */
export async function getSummaries(profileId) {
    return get(`/profiles/${profileId}/summaries`);
}

/**
 * Get a single summary
 * @param {string} profileId
 * @param {string} summaryId
 * @returns {Promise<Object>}
 */
export async function getSummary(profileId, summaryId) {
    return get(`/profiles/${profileId}/summaries/${summaryId}`);
}

/**
 * Request a new summary generation
 * @param {string} profileId
 * @param {Object} options
 * @param {string} options.startDate - Start date ISO string
 * @param {string} options.endDate - End date ISO string
 * @returns {Promise<{summaryId: string, status: string}>}
 */
export async function requestSummary(profileId, { startDate, endDate }) {
    return post(`/profiles/${profileId}/summaries`, { startDate, endDate });
}

/**
 * Poll for summary completion
 * @param {string} profileId
 * @param {string} summaryId
 * @param {number} maxAttempts - Maximum polling attempts
 * @param {number} interval - Polling interval in ms
 * @returns {Promise<Object>} Completed summary
 */
export async function waitForSummary(profileId, summaryId, maxAttempts = 30, interval = 2000) {
    for (let i = 0; i < maxAttempts; i++) {
        const summary = await getSummary(profileId, summaryId);

        if (summary.status === 'completed') {
            return summary;
        }

        if (summary.status === 'failed') {
            throw new Error(summary.errorMessage || 'Summary generation failed');
        }

        // Wait before next poll
        await new Promise(resolve => setTimeout(resolve, interval));
    }

    throw new Error('Summary generation timed out');
}

/**
 * Download summary PDF
 * @param {string} pdfUrl - Signed PDF URL
 */
export async function downloadSummaryPdf(pdfUrl) {
    const response = await fetch(pdfUrl);
    const blob = await response.blob();

    // Create download link
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `MediBuddy-Summary-${new Date().toISOString().split('T')[0]}.pdf`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
}

/**
 * Share summary (using Web Share API if available)
 * @param {Object} summary
 */
export async function shareSummary(summary) {
    if (navigator.share) {
        await navigator.share({
            title: 'MediBuddy Consultation Summary',
            text: `Health summary from ${new Date(summary.startDate).toLocaleDateString()} to ${new Date(summary.endDate).toLocaleDateString()}`,
            url: summary.pdfUrl
        });
    } else {
        // Fallback - copy URL to clipboard
        await navigator.clipboard.writeText(summary.pdfUrl);
        return { copied: true };
    }
}

// Alias exports for backward compatibility with SummaryPage.jsx
export { requestSummary as generateSummary };
export { downloadSummaryPdf as saveSummaryPdf };
export { shareSummary as nativeShareSummary };

export default {
    getSummaries,
    getSummary,
    requestSummary,
    waitForSummary,
    downloadSummaryPdf,
    shareSummary,
    // Aliases
    generateSummary: requestSummary,
    saveSummaryPdf: downloadSummaryPdf,
    nativeShareSummary: shareSummary
};
