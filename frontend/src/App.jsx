import { Routes, Route, Navigate } from 'react-router-dom';
import { Analytics } from '@vercel/analytics/react';
import { AuthProvider } from './contexts/AuthContext';
import { SyncProvider } from './contexts/SyncContext';
import ProtectedRoute from './components/ProtectedRoute';
import MainLayout from './layouts/MainLayout';

// Onboarding Pages
import {
    RoleSelectionPage,
    PreferencesPage,
    ProfileSetupPage,
    MedicationSetupPage
} from './pages/onboarding';

// Main Pages
import LoginPage from './pages/LoginPage';
import HomePage from './pages/HomePage';
import MedicationsPage from './pages/MedicationsPage';
import SymptomsPage from './pages/SymptomsPage';
import SummaryPage from './pages/SummaryPage';
import SettingsPage from './pages/SettingsPage';
import MessagesPage from './pages/MessagesPage';
import TrackerPage from './pages/TrackerPage';
import AppointmentsPage from './pages/AppointmentsPage';
import ProfilePage from './pages/ProfilePage';

/**
 * App Component
 * 
 * Main application component with routing and context providers.
 */
function App() {
    return (
        <AuthProvider>
            <SyncProvider>
                <Routes>
                    {/* Onboarding flow */}
                    <Route path="/onboarding" element={<Navigate to="/onboarding/role" replace />} />
                    <Route path="/onboarding/role" element={<RoleSelectionPage />} />
                    <Route path="/onboarding/preferences" element={<PreferencesPage />} />
                    <Route path="/onboarding/profile" element={<ProfileSetupPage />} />
                    <Route path="/onboarding/medications" element={<MedicationSetupPage />} />

                    {/* Login */}
                    <Route path="/login" element={<LoginPage />} />

                    {/* Protected routes with bottom navigation */}
                    <Route
                        path="/"
                        element={
                            <ProtectedRoute>
                                <MainLayout />
                            </ProtectedRoute>
                        }
                    >
                        <Route index element={<HomePage />} />
                        <Route path="messages" element={<MessagesPage />} />
                        <Route path="tracker" element={<TrackerPage />} />
                        <Route path="medications" element={<MedicationsPage />} />
                        <Route path="appointments" element={<AppointmentsPage />} />
                        <Route path="symptoms" element={<SymptomsPage />} />
                        <Route path="summary" element={<SummaryPage />} />
                        <Route path="profile" element={<ProfilePage />} />
                        <Route path="settings" element={<SettingsPage />} />
                    </Route>

                    {/* Fallback redirect */}
                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
            </SyncProvider>
            <Analytics />
        </AuthProvider>
    );
}

export default App;

