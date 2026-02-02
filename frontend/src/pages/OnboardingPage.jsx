import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Button } from '../components/ui';

/**
 * Onboarding Page
 * 
 * First-time user onboarding with consent.
 */
function OnboardingPage() {
    const navigate = useNavigate();
    const { completeOnboarding } = useAuth();
    const [currentStep, setCurrentStep] = useState(0);

    const steps = [
        {
            title: 'Welcome to MediBuddy',
            description: 'Your personal companion for medication management and health tracking.',
            image: '💊'
        },
        {
            title: 'Never Miss a Dose',
            description: 'Get timely reminders for your medications via push notifications or SMS.',
            image: '⏰'
        },
        {
            title: 'Track Your Health',
            description: 'Log symptoms with our easy 5-star severity system and voice notes.',
            image: '📊'
        },
        {
            title: 'Share with Doctors',
            description: 'Generate PDF summaries for consultations with a single tap.',
            image: '📄'
        }
    ];

    const handleNext = () => {
        if (currentStep < steps.length - 1) {
            setCurrentStep(currentStep + 1);
        } else {
            completeOnboarding();
            navigate('/login');
        }
    };

    const handleSkip = () => {
        completeOnboarding();
        navigate('/login');
    };

    const step = steps[currentStep];

    return (
        <div className="min-h-screen bg-gradient-mint flex flex-col">
            {/* Skip button */}
            <div className="flex justify-end p-4">
                <button
                    onClick={handleSkip}
                    className="text-mint-600 font-medium"
                >
                    Skip
                </button>
            </div>

            {/* Content */}
            <div className="flex-1 flex flex-col items-center justify-center px-8 text-center">
                {/* Illustration */}
                <div className="text-8xl mb-8 animate-fade-in" key={currentStep}>
                    {step.image}
                </div>

                {/* Text */}
                <h1 className="text-display-lg text-slate-900 mb-4">
                    {step.title}
                </h1>
                <p className="text-body-lg text-slate-600 max-w-sm">
                    {step.description}
                </p>
            </div>

            {/* Progress dots */}
            <div className="flex justify-center gap-2 mb-8">
                {steps.map((_, index) => (
                    <div
                        key={index}
                        className={`w-2 h-2 rounded-full transition-colors ${index === currentStep ? 'bg-mint-500' : 'bg-mint-200'
                            }`}
                    />
                ))}
            </div>

            {/* Button */}
            <div className="px-8 pb-safe mb-8">
                <Button fullWidth onClick={handleNext}>
                    {currentStep === steps.length - 1 ? 'Get Started' : 'Next'}
                </Button>
            </div>
        </div>
    );
}

export default OnboardingPage;
