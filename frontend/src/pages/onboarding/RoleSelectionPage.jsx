import { useNavigate } from 'react-router-dom';
import { Card, Button } from '../../components/ui';

/**
 * Role Selection Page
 * 
 * Step 1: Choose whether managing care for self or someone else
 */
function RoleSelectionPage() {
    const navigate = useNavigate();

    const handleSelectRole = (role) => {
        // Store the selected role
        sessionStorage.setItem('onboarding_role', role);
        navigate('/onboarding/preferences');
    };

    return (
        <div className="min-h-screen bg-gradient-mint flex flex-col">
            {/* Header */}
            <div className="pt-12 pb-8 px-6 text-center">
                <div className="text-5xl mb-4">👋</div>
                <h1 className="text-display-lg text-slate-900 mb-2">
                    Who are you caring for?
                </h1>
                <p className="text-body-md text-slate-600">
                    This helps us personalize your experience
                </p>
            </div>

            {/* Role Options */}
            <div className="flex-1 px-6 space-y-4">
                <Card
                    interactive
                    className="p-6 cursor-pointer hover:border-mint-500 border-2 border-transparent transition-all"
                    onClick={() => handleSelectRole('self')}
                >
                    <div className="flex items-center gap-4">
                        <div className="w-16 h-16 rounded-full bg-mint-100 flex items-center justify-center">
                            <span className="text-3xl">🧑</span>
                        </div>
                        <div className="flex-1">
                            <h3 className="text-display-md text-slate-900">Myself</h3>
                            <p className="text-body-sm text-slate-600">
                                I'm managing my own medications and health
                            </p>
                        </div>
                        <div className="text-mint-500">
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                            </svg>
                        </div>
                    </div>
                </Card>

                <Card
                    interactive
                    className="p-6 cursor-pointer hover:border-mint-500 border-2 border-transparent transition-all"
                    onClick={() => handleSelectRole('caregiver')}
                >
                    <div className="flex items-center gap-4">
                        <div className="w-16 h-16 rounded-full bg-coral-100 flex items-center justify-center">
                            <span className="text-3xl">👨‍👩‍👦</span>
                        </div>
                        <div className="flex-1">
                            <h3 className="text-display-md text-slate-900">Someone Else</h3>
                            <p className="text-body-sm text-slate-600">
                                I'm a caregiver for a family member or loved one
                            </p>
                        </div>
                        <div className="text-mint-500">
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                            </svg>
                        </div>
                    </div>
                </Card>
            </div>

            {/* Footer */}
            <div className="px-6 pb-safe mb-8 text-center">
                <p className="text-caption text-slate-500">
                    You can change this later in settings
                </p>
            </div>
        </div>
    );
}

export default RoleSelectionPage;
