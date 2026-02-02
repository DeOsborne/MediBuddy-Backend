import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Input } from '../../components/ui';

/**
 * Profile Setup Page
 * 
 * Step 3: Create health profile for self or dependent
 */
function ProfileSetupPage() {
    const navigate = useNavigate();
    const role = sessionStorage.getItem('onboarding_role') || 'self';

    const [formData, setFormData] = useState({
        name: '',
        dateOfBirth: '',
        gender: '',
        bloodType: '',
        allergies: '',
        conditions: ''
    });

    const handleChange = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handleContinue = () => {
        // Store profile data
        sessionStorage.setItem('onboarding_profile', JSON.stringify(formData));
        navigate('/onboarding/medications');
    };

    const handleBack = () => {
        navigate('/onboarding/preferences');
    };

    const genderOptions = [
        { value: 'male', label: 'Male', icon: '👨' },
        { value: 'female', label: 'Female', icon: '👩' },
        { value: 'other', label: 'Other', icon: '🧑' }
    ];

    const bloodTypes = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'Unknown'];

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
                    {role === 'self' ? 'Your Profile' : 'Care Recipient Profile'}
                </h1>
                <p className="text-body-md text-slate-600">
                    {role === 'self'
                        ? 'Tell us about yourself'
                        : 'Tell us about the person you\'re caring for'}
                </p>
            </div>

            {/* Form */}
            <div className="flex-1 px-6 py-6 space-y-5 overflow-y-auto">
                {/* Name */}
                <Input
                    label={role === 'self' ? 'Your Name' : 'Their Name'}
                    placeholder="Enter full name"
                    value={formData.name}
                    onChange={(e) => handleChange('name', e.target.value)}
                />

                {/* Date of Birth */}
                <Input
                    label="Date of Birth"
                    type="date"
                    value={formData.dateOfBirth}
                    onChange={(e) => handleChange('dateOfBirth', e.target.value)}
                />

                {/* Gender */}
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                        Gender
                    </label>
                    <div className="flex gap-3">
                        {genderOptions.map(option => (
                            <button
                                key={option.value}
                                onClick={() => handleChange('gender', option.value)}
                                className={`
                                    flex-1 py-3 px-4 rounded-button text-center transition-all
                                    ${formData.gender === option.value
                                        ? 'bg-mint-500 text-white shadow-button'
                                        : 'bg-white text-slate-700 shadow-card hover:shadow-md'}
                                `}
                            >
                                <span className="text-xl block mb-1">{option.icon}</span>
                                <span className="text-sm font-medium">{option.label}</span>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Blood Type */}
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                        Blood Type (Optional)
                    </label>
                    <div className="flex flex-wrap gap-2">
                        {bloodTypes.map(type => (
                            <button
                                key={type}
                                onClick={() => handleChange('bloodType', type)}
                                className={`
                                    px-4 py-2 rounded-full text-sm font-medium transition-all
                                    ${formData.bloodType === type
                                        ? 'bg-mint-500 text-white'
                                        : 'bg-white text-slate-700 border border-slate-200 hover:border-mint-300'}
                                `}
                            >
                                {type}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Allergies */}
                <Input
                    label="Known Allergies (Optional)"
                    placeholder="e.g., Penicillin, Peanuts"
                    value={formData.allergies}
                    onChange={(e) => handleChange('allergies', e.target.value)}
                />

                {/* Medical Conditions */}
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">
                        Medical Conditions (Optional)
                    </label>
                    <textarea
                        className="input min-h-[80px]"
                        placeholder="e.g., Diabetes, Hypertension"
                        value={formData.conditions}
                        onChange={(e) => handleChange('conditions', e.target.value)}
                    />
                </div>
            </div>

            {/* Continue Button */}
            <div className="px-6 pb-safe mb-8">
                <Button
                    fullWidth
                    onClick={handleContinue}
                    disabled={!formData.name || !formData.dateOfBirth}
                >
                    Continue to Medications
                </Button>
                <button
                    className="w-full text-center text-mint-600 font-medium py-3 mt-2"
                    onClick={handleContinue}
                >
                    Skip for now
                </button>
            </div>
        </div>
    );
}

export default ProfileSetupPage;
