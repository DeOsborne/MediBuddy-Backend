import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Button, Input, Card } from '../components/ui';

/**
 * Profile Page
 * 
 * View and edit user profile with settings.
 */
function ProfilePage() {
    const navigate = useNavigate();
    const { user, updateProfile, logout } = useAuth();
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);

    // Form state
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        dateOfBirth: '',
        gender: '',
        emergencyContact: {
            name: '',
            phone: '',
            relationship: ''
        }
    });

    useEffect(() => {
        if (user) {
            setFormData({
                name: user.name || '',
                email: user.email || '',
                phone: user.phone || '',
                dateOfBirth: user.dateOfBirth || '',
                gender: user.gender || '',
                emergencyContact: user.emergencyContact || {
                    name: '',
                    phone: '',
                    relationship: ''
                }
            });
        }
    }, [user]);

    const handleChange = (field, value) => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }));
    };

    const handleEmergencyContactChange = (field, value) => {
        setFormData(prev => ({
            ...prev,
            emergencyContact: {
                ...prev.emergencyContact,
                [field]: value
            }
        }));
    };

    const handleSave = async () => {
        setSaving(true);
        try {
            await updateProfile(formData);
            setShowEditModal(false);
        } catch (error) {
            console.error('Error saving profile:', error);
        } finally {
            setSaving(false);
        }
    };

    const handleLogout = async () => {
        await logout();
        navigate('/login');
    };

    if (loading) {
        return (
            <div className="px-4 py-6 space-y-4">
                <div className="skeleton h-32 rounded-2xl" />
                <div className="skeleton h-48 rounded-2xl" />
            </div>
        );
    }

    return (
        <div className="px-4 py-6 space-y-6">
            {/* Header */}
            <header className="flex items-center justify-between">
                <h1 className="text-2xl font-bold text-slate-900">Profile</h1>
                <button
                    onClick={() => setShowEditModal(true)}
                    className="text-mint-600 font-medium"
                >
                    Edit
                </button>
            </header>

            {/* Profile Card */}
            <Card className="text-center py-8">
                <div className="w-24 h-24 mx-auto rounded-full bg-gradient-to-br from-mint-400 to-teal-500 flex items-center justify-center mb-4">
                    <span className="text-4xl text-white font-bold">
                        {user?.name?.charAt(0) || 'U'}
                    </span>
                </div>
                <h2 className="text-xl font-bold text-slate-900">{user?.name || 'User'}</h2>
                <p className="text-slate-500">{user?.phone || 'No phone'}</p>
                {user?.email && <p className="text-slate-500 text-sm">{user.email}</p>}
            </Card>

            {/* Personal Information */}
            <Card>
                <h3 className="font-semibold text-slate-900 mb-4">Personal Information</h3>
                <div className="space-y-4">
                    <InfoRow label="Full Name" value={formData.name || 'Not set'} />
                    <InfoRow label="Phone" value={formData.phone || 'Not set'} />
                    <InfoRow label="Email" value={formData.email || 'Not set'} />
                    <InfoRow label="Date of Birth" value={formData.dateOfBirth || 'Not set'} />
                    <InfoRow label="Gender" value={formData.gender || 'Not set'} />
                </div>
            </Card>

            {/* Emergency Contact */}
            <Card>
                <h3 className="font-semibold text-slate-900 mb-4">Emergency Contact</h3>
                <div className="space-y-4">
                    <InfoRow label="Name" value={formData.emergencyContact?.name || 'Not set'} />
                    <InfoRow label="Phone" value={formData.emergencyContact?.phone || 'Not set'} />
                    <InfoRow label="Relationship" value={formData.emergencyContact?.relationship || 'Not set'} />
                </div>
            </Card>

            {/* Actions */}
            <div className="space-y-3">
                <Button
                    variant="secondary"
                    fullWidth
                    onClick={() => navigate('/settings')}
                >
                    <SettingsIcon className="w-5 h-5 mr-2" />
                    App Settings
                </Button>

                <Button
                    variant="danger"
                    fullWidth
                    onClick={handleLogout}
                >
                    <LogoutIcon className="w-5 h-5 mr-2" />
                    Sign Out
                </Button>
            </div>

            {/* Edit Modal */}
            {showEditModal && (
                <div className="fixed inset-0 bg-black/50 flex items-end z-50">
                    <div className="bg-white w-full rounded-t-3xl p-6 max-h-[90vh] overflow-y-auto animate-slide-up">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-xl font-bold text-slate-900">Edit Profile</h2>
                            <button onClick={() => setShowEditModal(false)} className="text-slate-400">
                                <CloseIcon className="w-6 h-6" />
                            </button>
                        </div>

                        <div className="space-y-4">
                            <Input
                                label="Full Name"
                                value={formData.name}
                                onChange={(e) => handleChange('name', e.target.value)}
                            />
                            <Input
                                label="Email"
                                type="email"
                                value={formData.email}
                                onChange={(e) => handleChange('email', e.target.value)}
                            />
                            <Input
                                label="Date of Birth"
                                type="date"
                                value={formData.dateOfBirth}
                                onChange={(e) => handleChange('dateOfBirth', e.target.value)}
                            />
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                                    Gender
                                </label>
                                <select
                                    value={formData.gender}
                                    onChange={(e) => handleChange('gender', e.target.value)}
                                    className="input"
                                >
                                    <option value="">Select gender</option>
                                    <option value="male">Male</option>
                                    <option value="female">Female</option>
                                    <option value="other">Other</option>
                                    <option value="prefer-not-to-say">Prefer not to say</option>
                                </select>
                            </div>

                            <h4 className="font-medium text-slate-900 pt-4">Emergency Contact</h4>
                            <Input
                                label="Contact Name"
                                value={formData.emergencyContact?.name || ''}
                                onChange={(e) => handleEmergencyContactChange('name', e.target.value)}
                            />
                            <Input
                                label="Contact Phone"
                                type="tel"
                                value={formData.emergencyContact?.phone || ''}
                                onChange={(e) => handleEmergencyContactChange('phone', e.target.value)}
                            />
                            <Input
                                label="Relationship"
                                value={formData.emergencyContact?.relationship || ''}
                                onChange={(e) => handleEmergencyContactChange('relationship', e.target.value)}
                                placeholder="e.g., Spouse, Parent, Sibling"
                            />
                        </div>

                        <div className="mt-6 space-y-3">
                            <Button fullWidth onClick={handleSave} loading={saving}>
                                Save Changes
                            </Button>
                            <Button variant="ghost" fullWidth onClick={() => setShowEditModal(false)}>
                                Cancel
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

// Helper Components
function InfoRow({ label, value }) {
    return (
        <div className="flex justify-between items-center py-2 border-b border-slate-100 last:border-0">
            <span className="text-slate-500">{label}</span>
            <span className="text-slate-900 font-medium">{value}</span>
        </div>
    );
}

function SettingsIcon({ className }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
    );
}

function LogoutIcon({ className }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
        </svg>
    );
}

function CloseIcon({ className }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
        </svg>
    );
}

export default ProfilePage;
