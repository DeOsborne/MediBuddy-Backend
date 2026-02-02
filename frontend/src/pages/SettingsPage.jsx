import { useAuth } from '../contexts/AuthContext';
import { useSync } from '../contexts/SyncContext';
import { Card, Button } from '../components/ui';

/**
 * Settings Page
 * 
 * User settings and app configuration.
 */
function SettingsPage() {
    const { user, logout } = useAuth();
    const { isOnline, pendingCount, sync, isSyncing } = useSync();

    const handleLogout = async () => {
        if (window.confirm('Are you sure you want to log out?')) {
            await logout();
        }
    };

    return (
        <div className="px-4 py-6 space-y-6">
            {/* Header */}
            <header>
                <h1 className="text-display-lg text-slate-900">Settings</h1>
            </header>

            {/* Profile Section */}
            <Card>
                <h2 className="text-display-md text-slate-900 mb-4">Profile</h2>
                <div className="space-y-3">
                    <div className="flex justify-between items-center py-2 border-b border-slate-100">
                        <span className="text-slate-600">Phone</span>
                        <span className="font-medium">{user?.phone || 'Not set'}</span>
                    </div>
                    <div className="flex justify-between items-center py-2 border-b border-slate-100">
                        <span className="text-slate-600">Name</span>
                        <span className="font-medium">{user?.name || 'Not set'}</span>
                    </div>
                    <div className="flex justify-between items-center py-2">
                        <span className="text-slate-600">Timezone</span>
                        <span className="font-medium">{user?.timezone || 'Africa/Lagos'}</span>
                    </div>
                </div>
            </Card>

            {/* Sync Section */}
            <Card>
                <h2 className="text-display-md text-slate-900 mb-4">Sync</h2>
                <div className="space-y-3">
                    <div className="flex justify-between items-center py-2 border-b border-slate-100">
                        <span className="text-slate-600">Status</span>
                        <span className={`chip ${isOnline ? 'chip-mint' : 'bg-slate-100 text-slate-600'}`}>
                            {isOnline ? 'Online' : 'Offline'}
                        </span>
                    </div>
                    <div className="flex justify-between items-center py-2 border-b border-slate-100">
                        <span className="text-slate-600">Pending Changes</span>
                        <span className={`font-medium ${pendingCount > 0 ? 'text-coral-600' : 'text-slate-900'}`}>
                            {pendingCount}
                        </span>
                    </div>
                    {pendingCount > 0 && (
                        <Button
                            variant="secondary"
                            fullWidth
                            loading={isSyncing}
                            onClick={sync}
                            disabled={!isOnline}
                        >
                            Sync Now
                        </Button>
                    )}
                </div>
            </Card>

            {/* Notifications Section */}
            <Card>
                <h2 className="text-display-md text-slate-900 mb-4">Notifications</h2>
                <div className="space-y-3">
                    <div className="flex justify-between items-center py-2 border-b border-slate-100">
                        <span className="text-slate-600">Push Notifications</span>
                        <button
                            className="w-12 h-6 bg-mint-500 rounded-full relative transition-colors"
                            aria-label="Toggle push notifications"
                        >
                            <span className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full" />
                        </button>
                    </div>
                    <div className="flex justify-between items-center py-2">
                        <span className="text-slate-600">SMS Fallback</span>
                        <button
                            className="w-12 h-6 bg-slate-200 rounded-full relative transition-colors"
                            aria-label="Toggle SMS fallback"
                        >
                            <span className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full" />
                        </button>
                    </div>
                </div>
            </Card>

            {/* About Section */}
            <Card>
                <h2 className="text-display-md text-slate-900 mb-4">About</h2>
                <div className="space-y-3">
                    <div className="flex justify-between items-center py-2 border-b border-slate-100">
                        <span className="text-slate-600">Version</span>
                        <span className="font-medium">1.0.0</span>
                    </div>
                    <button className="w-full text-left py-2 text-mint-600 border-b border-slate-100">
                        Privacy Policy
                    </button>
                    <button className="w-full text-left py-2 text-mint-600 border-b border-slate-100">
                        Terms of Service
                    </button>
                    <button className="w-full text-left py-2 text-mint-600">
                        Contact Support
                    </button>
                </div>
            </Card>

            {/* Logout */}
            <Button variant="danger" fullWidth onClick={handleLogout}>
                Log Out
            </Button>

            {/* Bottom spacing */}
            <div className="h-4" />
        </div>
    );
}

export default SettingsPage;
