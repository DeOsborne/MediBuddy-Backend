import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { Card, Button, Input } from '../../components/ui';

/**
 * Medication Setup Page
 * 
 * Step 4: Add medications and set reminder times
 */
function MedicationSetupPage() {
    const navigate = useNavigate();
    const { completeOnboarding } = useAuth();

    const [medications, setMedications] = useState([]);
    const [showAddForm, setShowAddForm] = useState(false);
    const [newMed, setNewMed] = useState({
        name: '',
        dosage: '',
        frequency: 'daily',
        times: ['08:00'],
        instructions: ''
    });

    const frequencyOptions = [
        { value: 'daily', label: 'Once Daily' },
        { value: 'twice', label: 'Twice Daily' },
        { value: 'thrice', label: '3 Times Daily' },
        { value: 'weekly', label: 'Weekly' },
        { value: 'asNeeded', label: 'As Needed' }
    ];

    const handleAddMedication = () => {
        if (newMed.name && newMed.dosage) {
            setMedications([...medications, { ...newMed, id: Date.now() }]);
            setNewMed({
                name: '',
                dosage: '',
                frequency: 'daily',
                times: ['08:00'],
                instructions: ''
            });
            setShowAddForm(false);
        }
    };

    const handleRemoveMedication = (id) => {
        setMedications(medications.filter(med => med.id !== id));
    };

    const handleAddTime = () => {
        setNewMed(prev => ({
            ...prev,
            times: [...prev.times, '12:00']
        }));
    };

    const handleTimeChange = (index, value) => {
        setNewMed(prev => ({
            ...prev,
            times: prev.times.map((t, i) => i === index ? value : t)
        }));
    };

    const handleComplete = () => {
        // Store medications
        sessionStorage.setItem('onboarding_medications', JSON.stringify(medications));

        // Complete onboarding
        completeOnboarding();

        // Navigate to login
        navigate('/login');
    };

    const handleBack = () => {
        navigate('/onboarding/profile');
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
                    Add Medications
                </h1>
                <p className="text-body-md text-slate-600">
                    Set up medication reminders in about 2 minutes
                </p>
            </div>

            {/* Content */}
            <div className="flex-1 px-6 py-6 space-y-4 overflow-y-auto">
                {/* Added Medications */}
                {medications.map(med => (
                    <Card key={med.id} className="relative">
                        <button
                            onClick={() => handleRemoveMedication(med.id)}
                            className="absolute top-3 right-3 text-slate-400 hover:text-coral-500"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                        <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-full bg-mint-100 flex items-center justify-center">
                                <span className="text-2xl">💊</span>
                            </div>
                            <div>
                                <h3 className="font-medium text-slate-900">{med.name}</h3>
                                <p className="text-body-sm text-slate-500">{med.dosage}</p>
                                <div className="flex gap-1 mt-1">
                                    {med.times.map((time, i) => (
                                        <span key={i} className="chip-mint text-xs">{time}</span>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </Card>
                ))}

                {/* Add Medication Form */}
                {showAddForm ? (
                    <Card className="space-y-4">
                        <h3 className="text-display-md text-slate-900">New Medication</h3>

                        <Input
                            label="Medication Name"
                            placeholder="e.g., Metformin"
                            value={newMed.name}
                            onChange={(e) => setNewMed({ ...newMed, name: e.target.value })}
                        />

                        <Input
                            label="Dosage"
                            placeholder="e.g., 500mg"
                            value={newMed.dosage}
                            onChange={(e) => setNewMed({ ...newMed, dosage: e.target.value })}
                        />

                        {/* Frequency */}
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">
                                How often?
                            </label>
                            <div className="flex flex-wrap gap-2">
                                {frequencyOptions.map(opt => (
                                    <button
                                        key={opt.value}
                                        onClick={() => setNewMed({ ...newMed, frequency: opt.value })}
                                        className={`
                                            px-3 py-2 rounded-full text-sm font-medium transition-all
                                            ${newMed.frequency === opt.value
                                                ? 'bg-mint-500 text-white'
                                                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}
                                        `}
                                    >
                                        {opt.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Reminder Times */}
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">
                                Reminder Times
                            </label>
                            <div className="space-y-2">
                                {newMed.times.map((time, index) => (
                                    <div key={index} className="flex items-center gap-2">
                                        <input
                                            type="time"
                                            className="input flex-1"
                                            value={time}
                                            onChange={(e) => handleTimeChange(index, e.target.value)}
                                        />
                                        {index > 0 && (
                                            <button
                                                onClick={() => setNewMed(prev => ({
                                                    ...prev,
                                                    times: prev.times.filter((_, i) => i !== index)
                                                }))}
                                                className="text-coral-500 p-2"
                                            >
                                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                </svg>
                                            </button>
                                        )}
                                    </div>
                                ))}
                                <button
                                    onClick={handleAddTime}
                                    className="text-mint-600 text-sm font-medium flex items-center gap-1"
                                >
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                                    </svg>
                                    Add another time
                                </button>
                            </div>
                        </div>

                        {/* Special Instructions */}
                        <Input
                            label="Special Instructions (Optional)"
                            placeholder="e.g., Take with food"
                            value={newMed.instructions}
                            onChange={(e) => setNewMed({ ...newMed, instructions: e.target.value })}
                        />

                        <div className="flex gap-3">
                            <Button
                                fullWidth
                                onClick={handleAddMedication}
                                disabled={!newMed.name || !newMed.dosage}
                            >
                                Add Medication
                            </Button>
                            <Button
                                variant="secondary"
                                fullWidth
                                onClick={() => setShowAddForm(false)}
                            >
                                Cancel
                            </Button>
                        </div>
                    </Card>
                ) : (
                    <button
                        onClick={() => setShowAddForm(true)}
                        className="w-full p-6 rounded-card border-2 border-dashed border-mint-300 text-mint-600 hover:border-mint-500 hover:bg-mint-50 transition-all flex items-center justify-center gap-2"
                    >
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                        </svg>
                        <span className="font-medium">Add Medication</span>
                    </button>
                )}

                {/* Empty State */}
                {medications.length === 0 && !showAddForm && (
                    <div className="text-center py-8">
                        <p className="text-5xl mb-4">💊</p>
                        <p className="text-body-md text-slate-600">
                            Add your medications to get reminders
                        </p>
                    </div>
                )}
            </div>

            {/* Continue Button */}
            <div className="px-6 pb-safe mb-8">
                <Button fullWidth onClick={handleComplete}>
                    {medications.length > 0 ? 'Finish Setup' : 'Skip & Finish Later'}
                </Button>
                <p className="text-center text-caption text-slate-500 mt-3">
                    You can add more medications anytime
                </p>
            </div>
        </div>
    );
}

export default MedicationSetupPage;
