import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, Button } from '../../components/ui';

/**
 * Preferences Page
 * 
 * Step 2: Set language and notification preferences
 */
function PreferencesPage() {
    const navigate = useNavigate();
    const [language, setLanguage] = useState('en');
    const [notificationType, setNotificationType] = useState('push');

    const languages = [
        { code: 'en', name: 'English', flag: '🇬🇧' },
        { code: 'yo', name: 'Yorùbá', flag: '🇳🇬' },
        { code: 'ig', name: 'Igbo', flag: '🇳🇬' },
        { code: 'ha', name: 'Hausa', flag: '🇳🇬' },
        { code: 'pcm', name: 'Pidgin', flag: '🇳🇬' }
    ];

    const notificationTypes = [
        {
            id: 'push',
            name: 'Push Notifications',
            icon: '🔔',
            description: 'Get instant alerts on your device'
        },
        {
            id: 'sms',
            name: 'SMS Messages',
            icon: '📱',
            description: 'Receive text message reminders'
        },
        {
            id: 'both',
            name: 'Both',
            icon: '✨',
            description: 'Push notifications with SMS backup'
        }
    ];

    const handleContinue = () => {
        // Store preferences
        sessionStorage.setItem('onboarding_language', language);
        sessionStorage.setItem('onboarding_notification', notificationType);
        navigate('/onboarding/profile');
    };

    const handleBack = () => {
        navigate('/onboarding/role');
    };

    return (
        <div className="min-h-screen bg-gradient-mint flex flex-col">
            {/* Header */}
            <div className="pt-8 px-6">
                <button
                    onClick={handleBack}
                    className="flex items-center text-slate-600 mb-4"
                >
                    <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                    Back
                </button>
                <h1 className="text-display-lg text-slate-900 mb-2">
                    Your Preferences
                </h1>
                <p className="text-body-md text-slate-600">
                    Customize how MediBuddy works for you
                </p>
            </div>

            {/* Content */}
            <div className="flex-1 px-6 py-6 space-y-6 overflow-y-auto">
                {/* Language Selection */}
                <section>
                    <h2 className="text-display-md text-slate-900 mb-3">Language</h2>
                    <div className="grid grid-cols-2 gap-3">
                        {languages.map(lang => (
                            <button
                                key={lang.code}
                                onClick={() => setLanguage(lang.code)}
                                className={`
                                    p-4 rounded-card text-left transition-all
                                    ${language === lang.code
                                        ? 'bg-mint-500 text-white shadow-button'
                                        : 'bg-white text-slate-900 shadow-card hover:shadow-md'}
                                `}
                            >
                                <span className="text-2xl mb-1 block">{lang.flag}</span>
                                <span className="font-medium">{lang.name}</span>
                            </button>
                        ))}
                    </div>
                </section>

                {/* Notification Type */}
                <section>
                    <h2 className="text-display-md text-slate-900 mb-3">Reminders</h2>
                    <div className="space-y-3">
                        {notificationTypes.map(type => (
                            <button
                                key={type.id}
                                onClick={() => setNotificationType(type.id)}
                                className={`
                                    w-full p-4 rounded-card text-left flex items-center gap-4 transition-all
                                    ${notificationType === type.id
                                        ? 'bg-mint-500 text-white shadow-button'
                                        : 'bg-white text-slate-900 shadow-card hover:shadow-md'}
                                `}
                            >
                                <span className="text-2xl">{type.icon}</span>
                                <div className="flex-1">
                                    <p className="font-medium">{type.name}</p>
                                    <p className={`text-sm ${notificationType === type.id ? 'text-mint-100' : 'text-slate-500'}`}>
                                        {type.description}
                                    </p>
                                </div>
                                {notificationType === type.id && (
                                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                    </svg>
                                )}
                            </button>
                        ))}
                    </div>
                </section>
            </div>

            {/* Continue Button */}
            <div className="px-6 pb-safe mb-8">
                <Button fullWidth onClick={handleContinue}>
                    Continue
                </Button>
            </div>
        </div>
    );
}

export default PreferencesPage;
