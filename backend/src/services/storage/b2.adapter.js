/**
 * Storage Adapter - Backblaze B2 via S3-compatible API
 * Uses AWS SDK v3 as per requirement (no native B2 SDK)
 */

import {
    S3Client,
    PutObjectCommand,
    GetObjectCommand,
    DeleteObjectCommand,
    HeadObjectCommand
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { Upload } from '@aws-sdk/lib-storage';

// B2 configuration from environment
const B2_ENDPOINT = process.env.B2_ENDPOINT;
const B2_REGION = process.env.B2_REGION || 'us-west-004';
const B2_KEY_ID = process.env.B2_KEY_ID;
const B2_APP_KEY = process.env.B2_APP_KEY;
const B2_BUCKET = process.env.B2_BUCKET;

/**
 * Initialize S3 client for B2
 */
const s3Client = new S3Client({
    endpoint: B2_ENDPOINT,
    region: B2_REGION,
    credentials: {
        accessKeyId: B2_KEY_ID,
        secretAccessKey: B2_APP_KEY
    },
    forcePathStyle: true // Required for B2 compatibility
});

/**
 * Upload a file to B2 storage
 * @param {Object} options
 * @param {string} options.key - Object key (path in bucket)
 * @param {Buffer|Uint8Array|ReadableStream} options.buffer - File content
 * @param {string} options.contentType - MIME type
 * @param {Object} options.metadata - Optional metadata
 * @returns {Promise<{key: string, etag: string}>}
 */
export async function uploadFile({ key, buffer, contentType, metadata = {} }) {
    const command = new PutObjectCommand({
        Bucket: B2_BUCKET,
        Key: key,
        Body: buffer,
        ContentType: contentType,
        Metadata: metadata
    });

    const result = await s3Client.send(command);

    return {
        key,
        etag: result.ETag
    };
}

/**
 * Upload a large file using multipart upload
 * @param {Object} options
 * @param {string} options.key - Object key
 * @param {ReadableStream|Buffer} options.body - File content
 * @param {string} options.contentType - MIME type
 * @param {Function} options.onProgress - Progress callback
 * @returns {Promise<{key: string, location: string}>}
 */
export async function uploadLargeFile({ key, body, contentType, onProgress }) {
    const upload = new Upload({
        client: s3Client,
        params: {
            Bucket: B2_BUCKET,
            Key: key,
            Body: body,
            ContentType: contentType
        },
        queueSize: 4,
        partSize: 5 * 1024 * 1024 // 5MB parts
    });

    if (onProgress) {
        upload.on('httpUploadProgress', (progress) => {
            onProgress({
                loaded: progress.loaded,
                total: progress.total,
                percent: Math.round((progress.loaded / progress.total) * 100)
            });
        });
    }

    const result = await upload.done();

    return {
        key,
        location: result.Location
    };
}

/**
 * Download a file from B2 storage
 * @param {string} key - Object key
 * @returns {Promise<{buffer: Buffer, contentType: string}>}
 */
export async function downloadFile(key) {
    const command = new GetObjectCommand({
        Bucket: B2_BUCKET,
        Key: key
    });

    const response = await s3Client.send(command);

    // Convert stream to buffer
    const chunks = [];
    for await (const chunk of response.Body) {
        chunks.push(chunk);
    }

    return {
        buffer: Buffer.concat(chunks),
        contentType: response.ContentType
    };
}

/**
 * Generate a signed download URL
 * @param {string} key - Object key
 * @param {number} expiresIn - Expiration time in seconds (default 1 hour)
 * @returns {Promise<string>} Signed URL
 */
export async function getSignedDownloadUrl(key, expiresIn = 3600) {
    const command = new GetObjectCommand({
        Bucket: B2_BUCKET,
        Key: key
    });

    return getSignedUrl(s3Client, command, { expiresIn });
}

/**
 * Generate a signed upload URL
 * @param {string} key - Object key
 * @param {string} contentType - Expected content type
 * @param {number} expiresIn - Expiration time in seconds (default 1 hour)
 * @returns {Promise<string>} Signed URL
 */
export async function getSignedUploadUrl(key, contentType, expiresIn = 3600) {
    const command = new PutObjectCommand({
        Bucket: B2_BUCKET,
        Key: key,
        ContentType: contentType
    });

    return getSignedUrl(s3Client, command, { expiresIn });
}

/**
 * Delete a file from B2 storage
 * @param {string} key - Object key
 * @returns {Promise<void>}
 */
export async function deleteFile(key) {
    const command = new DeleteObjectCommand({
        Bucket: B2_BUCKET,
        Key: key
    });

    await s3Client.send(command);
}

/**
 * Check if a file exists
 * @param {string} key - Object key
 * @returns {Promise<boolean>}
 */
export async function fileExists(key) {
    try {
        const command = new HeadObjectCommand({
            Bucket: B2_BUCKET,
            Key: key
        });

        await s3Client.send(command);
        return true;
    } catch (error) {
        if (error.name === 'NotFound') {
            return false;
        }
        throw error;
    }
}

/**
 * Get file metadata
 * @param {string} key - Object key
 * @returns {Promise<Object>}
 */
export async function getFileMetadata(key) {
    const command = new HeadObjectCommand({
        Bucket: B2_BUCKET,
        Key: key
    });

    const response = await s3Client.send(command);

    return {
        contentType: response.ContentType,
        contentLength: response.ContentLength,
        lastModified: response.LastModified,
        etag: response.ETag,
        metadata: response.Metadata
    };
}

/**
 * Generate a unique key for a file
 * @param {string} prefix - Key prefix (e.g., 'voice-notes', 'summaries')
 * @param {string} profileId - Profile ID
 * @param {string} extension - File extension
 * @returns {string}
 */
export function generateFileKey(prefix, profileId, extension) {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substring(2, 10);
    return `${prefix}/${profileId}/${timestamp}-${random}.${extension}`;
}

export default {
    uploadFile,
    uploadLargeFile,
    downloadFile,
    getSignedDownloadUrl,
    getSignedUploadUrl,
    deleteFile,
    fileExists,
    getFileMetadata,
    generateFileKey
};
