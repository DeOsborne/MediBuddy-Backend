import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../lib/api';
import { getStoredAuth, setStoredAuth, clearStoredAuth } from '../lib/storage';

const AuthContext = createContext(null);

/**
 * Auth Provider Component
 * 
 * Manages authentication state and provides auth methods to components.
 */
export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [hasOnboarded, setHasOnboarded] = useState(false);
    const navigate = useNavigate();

    // Initialize auth state from storage
    useEffect(() => {
        const initAuth = async () => {
            try {
                // Check if user has completed onboarding
                const onboarded = localStorage.getItem('medibuddy_onboarded');
                setHasOnboarded(!!onboarded);

                const stored = await getStoredAuth();
                if (stored && stored.accessToken) {
                    api.setToken(stored.accessToken);
                    setUser(stored.user);
                    setIsAuthenticated(true);
                }
            } catch (error) {
                console.error('Failed to initialize auth:', error);
                // Continue without auth - don't block the app
            } finally {
                setIsLoading(false);
            }
        };

        initAuth();
    }, []);

    // Mark onboarding as complete
    const completeOnboarding = useCallback(() => {
        localStorage.setItem('medibuddy_onboarded', 'true');
        setHasOnboarded(true);
    }, []);

    /**
     * Request OTP for phone number
     */
    const requestOtp = useCallback(async (phone) => {
        const response = await api.post('/auth/otp', { phone });
        return response.data;
    }, []);

    /**
     * Verify OTP and authenticate
     */
    const verifyOtp = useCallback(async (requestId, otp) => {
        const response = await api.post('/auth/verify', { requestId, otp });
        const { accessToken, refreshToken, user: userData } = response.data;

        // Store tokens
        api.setToken(accessToken);
        await setStoredAuth({ accessToken, refreshToken, user: userData });

        setUser(userData);
        setIsAuthenticated(true);

        return userData;
    }, []);

    /**
     * Refresh access token
     */
    const refreshToken = useCallback(async () => {
        try {
            const stored = await getStoredAuth();
            if (!stored?.refreshToken) {
                throw new Error('No refresh token');
            }

            const response = await api.post('/auth/refresh', {
                refreshToken: stored.refreshToken
            });

            const { accessToken, refreshToken: newRefreshToken } = response.data;

            api.setToken(accessToken);
            await setStoredAuth({
                ...stored,
                accessToken,
                refreshToken: newRefreshToken
            });

            return accessToken;
        } catch (error) {
            // If refresh fails, logout
            await logout();
            throw error;
        }
    }, []);

    /**
     * Logout user
     */
    const logout = useCallback(async () => {
        try {
            await api.post('/auth/logout');
        } catch (error) {
            // Ignore logout errors
        } finally {
            api.setToken(null);
            await clearStoredAuth();
            setUser(null);
            setIsAuthenticated(false);
            navigate('/login');
        }
    }, [navigate]);

    /**
     * Update user consent
     */
    const updateConsent = useCallback(async (version) => {
        const response = await api.patch('/auth/consent', {
            accepted: true,
            version
        });

        const stored = await getStoredAuth();
        const updatedUser = { ...stored.user, consent: response.data.consent };
        await setStoredAuth({ ...stored, user: updatedUser });
        setUser(updatedUser);

        return updatedUser;
    }, []);

    const value = {
        user,
        isLoading,
        isAuthenticated,
        hasOnboarded,
        requestOtp,
        verifyOtp,
        refreshToken,
        logout,
        updateConsent,
        completeOnboarding
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}

/**
 * Hook to access auth context
 */
export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
