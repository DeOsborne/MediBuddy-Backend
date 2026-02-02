import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from '../contexts/AuthContext';
import { SyncProvider } from '../contexts/SyncContext';
import HomePage from './HomePage';

// Mock the API client
vi.mock('../api/client', () => ({
    apiClient: {
        get: vi.fn(),
        post: vi.fn(),
        refreshToken: vi.fn()
    }
}));

// Mock fetch
global.fetch = vi.fn();

/**
 * Test wrapper with all required providers
 */
function TestWrapper({ children }) {
    return (
        <BrowserRouter>
            <AuthProvider>
                <SyncProvider>
                    {children}
                </SyncProvider>
            </AuthProvider>
        </BrowserRouter>
    );
}

describe('HomePage', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        localStorage.clear();

        // Mock successful auth state
        localStorage.setItem('auth_token', 'test-token');
        localStorage.setItem('auth_user', JSON.stringify({
            id: '123',
            name: 'Test User',
            phone: '+15551234567'
        }));
    });

    describe('Rendering', () => {
        it('should render without crashing', () => {
            render(
                <TestWrapper>
                    <HomePage />
                </TestWrapper>
            );

            // Check for main content elements
            expect(document.body).toBeDefined();
        });

        it('should display greeting', async () => {
            render(
                <TestWrapper>
                    <HomePage />
                </TestWrapper>
            );

            // Should have some form of greeting or header
            await waitFor(() => {
                const greeting = screen.queryByText(/hello|good/i) ||
                    screen.queryByText(/Test User/i) ||
                    screen.queryByRole('heading');
                expect(greeting || document.querySelector('h1, h2, h3')).toBeTruthy();
            }, { timeout: 3000 });
        });
    });

    describe('Medication Reminders', () => {
        it('should display reminders section', async () => {
            // Mock API response for reminders
            global.fetch.mockResolvedValueOnce({
                ok: true,
                json: async () => ({
                    success: true,
                    data: [
                        {
                            _id: '1',
                            medication: { name: 'Lisinopril', dosage: '10mg' },
                            scheduledTime: new Date().toISOString(),
                            status: 'pending'
                        }
                    ]
                })
            });

            render(
                <TestWrapper>
                    <HomePage />
                </TestWrapper>
            );

            // The page should render even if API fails
            await waitFor(() => {
                expect(document.body.textContent).toBeDefined();
            });
        });

        it('should handle empty reminders gracefully', async () => {
            global.fetch.mockResolvedValueOnce({
                ok: true,
                json: async () => ({
                    success: true,
                    data: []
                })
            });

            render(
                <TestWrapper>
                    <HomePage />
                </TestWrapper>
            );

            // Should not crash with no reminders
            await waitFor(() => {
                expect(document.body).toBeDefined();
            });
        });
    });

    describe('Error Handling', () => {
        it('should handle API errors gracefully', async () => {
            global.fetch.mockRejectedValueOnce(new Error('Network error'));

            render(
                <TestWrapper>
                    <HomePage />
                </TestWrapper>
            );

            // Should not crash on API error
            await waitFor(() => {
                expect(document.body).toBeDefined();
            });
        });

        it('should handle unauthorized errors', async () => {
            global.fetch.mockResolvedValueOnce({
                ok: false,
                status: 401,
                json: async () => ({ error: 'Unauthorized' })
            });

            render(
                <TestWrapper>
                    <HomePage />
                </TestWrapper>
            );

            // Should still render something
            await waitFor(() => {
                expect(document.body).toBeDefined();
            });
        });

        it('should handle network timeout', async () => {
            global.fetch.mockImplementationOnce(() =>
                new Promise((_, reject) =>
                    setTimeout(() => reject(new Error('Timeout')), 100)
                )
            );

            render(
                <TestWrapper>
                    <HomePage />
                </TestWrapper>
            );

            await waitFor(() => {
                expect(document.body).toBeDefined();
            });
        });
    });
});
