import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

let mongoServer;

/**
 * Connect to in-memory MongoDB for testing
 */
export async function connectTestDb() {
    mongoServer = await MongoMemoryServer.create();
    const uri = mongoServer.getUri();
    await mongoose.connect(uri);
}

/**
 * Close connection and stop server
 */
export async function closeTestDb() {
    if (mongoose.connection.readyState !== 0) {
        await mongoose.connection.dropDatabase();
        await mongoose.disconnect();
    }
    if (mongoServer) {
        await mongoServer.stop();
    }
}

/**
 * Clear all collections
 */
export async function clearTestDb() {
    const collections = mongoose.connection.collections;
    for (const key in collections) {
        await collections[key].deleteMany({});
    }
}

/**
 * Create mock request object
 */
export function mockRequest(options = {}) {
    return {
        body: options.body || {},
        params: options.params || {},
        query: options.query || {},
        headers: options.headers || {},
        userId: options.userId || null,
        validated: options.validated || {},
        user: options.user || null,
        ...options
    };
}

/**
 * Create mock response object
 */
export function mockResponse() {
    const res = {
        statusCode: 200,
        data: null,
        headers: {}
    };

    res.status = (code) => {
        res.statusCode = code;
        return res;
    };

    res.json = (data) => {
        res.data = data;
        return res;
    };

    res.send = (data) => {
        res.data = data;
        return res;
    };

    res.set = (headers) => {
        res.headers = { ...res.headers, ...headers };
        return res;
    };

    return res;
}

/**
 * Create a test user
 */
export async function createTestUser(User, overrides = {}) {
    const user = await User.create({
        phone: '+1' + Math.floor(1000000000 + Math.random() * 9000000000),
        name: 'Test User',
        timezone: 'America/New_York',
        consent: { termsAccepted: true, dataProcessing: true },
        ...overrides
    });
    return user;
}

/**
 * Create a test profile
 */
export async function createTestProfile(Profile, userId, overrides = {}) {
    const profile = await Profile.create({
        name: 'Test Patient',
        ownerId: userId,
        dateOfBirth: new Date('1990-01-01'),
        ...overrides
    });
    return profile;
}

/**
 * Generate JWT token for testing
 */
export function generateTestToken(jwt, userId) {
    return jwt.sign(
        { userId },
        process.env.JWT_SECRET || 'test-secret',
        { expiresIn: '1h' }
    );
}
