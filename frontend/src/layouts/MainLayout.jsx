import { Outlet } from 'react-router-dom';
import { useSync } from '../contexts/SyncContext';
import { BottomNavigation } from '../components';

/**
 * Main Layout Component
 * 
 * Layout with bottom navigation for main app screens.
 */
function MainLayout() {
    const { isOnline, pendingCount } = useSync();

    return (
        <div className="min-h-screen bg-gradient-to-b from-mint-50 to-white">
            {/* Offline indicator */}
            {!isOnline && (
                <div className="fixed top-0 inset-x-0 z-50 bg-slate-800 text-white text-sm text-center py-2">
                    <span className="inline-flex items-center gap-2">
                        <span className="w-2 h-2 bg-amber-400 rounded-full animate-pulse" />
                        You're offline. Changes will sync when you reconnect.
                        {pendingCount > 0 && ` (${pendingCount} pending)`}
                    </span>
                </div>
            )}

            {/* Main content */}
            <main className={`pb-20 ${!isOnline ? 'pt-10' : ''}`}>
                <Outlet />
            </main>

            {/* Bottom navigation */}
            <BottomNavigation />
        </div>
    );
}

export default MainLayout;
