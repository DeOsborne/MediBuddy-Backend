import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

/**
 * Protected Route Component
 * 
 * Redirects to onboarding or login if not authenticated.
 */
function ProtectedRoute({ children }) {
    const { isAuthenticated, isLoading, hasOnboarded } = useAuth();

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-mint">
                <div className="spinner w-10 h-10 border-4" />
            </div>
        );
    }

    // First time users go to onboarding
    if (!hasOnboarded) {
        return <Navigate to="/onboarding/role" replace />;
    }

    // Not authenticated goes to login
    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    return children;
}

export default ProtectedRoute;

