import { useState, useEffect } from 'react';
import { Card, Button } from '../components/ui';
import { format } from 'date-fns';

/**
 * Severity Labels
 */
const severityLabels = ['Mild', 'Slight', 'Moderate', 'Severe', 'Critical'];

/**
 * Symptoms Page
 * 
 * Log and view symptoms with severity tracking.
 */
function SymptomsPage() {
    const [symptoms, setSymptoms] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showLogForm, setShowLogForm] = useState(false);
    const [newSymptom, setNewSymptom] = useState({
        symptom: '',
        severity: 3,
        notes: ''
    });

    useEffect(() => {
        // TODO: Fetch symptoms from API
        setSymptoms([
            {
                _id: '1',
                symptom: 'Headache',
                severity: 3,
                notes: 'Started after lunch',
                createdAt: new Date().toISOString()
            },
            {
                _id: '2',
                symptom: 'Fatigue',
                severity: 2,
                notes: 'Mild tiredness in the afternoon',
                createdAt: new Date(Date.now() - 86400000).toISOString()
            }
        ]);
        setLoading(false);
    }, []);

    const handleLogSymptom = () => {
        // TODO: Save to API and IndexedDB
        setSymptoms([
            {
                _id: Date.now().toString(),
                ...newSymptom,
                createdAt: new Date().toISOString()
            },
            ...symptoms
        ]);
        setShowLogForm(false);
        setNewSymptom({ symptom: '', severity: 3, notes: '' });
    };

    return (
        <div className="px-4 py-6 space-y-6">
            {/* Header */}
            <header className="flex justify-between items-center">
                <h1 className="text-display-lg text-slate-900">Symptoms</h1>
                <Button variant="secondary" size="sm" onClick={() => setShowLogForm(true)}>
                    + Log
                </Button>
            </header>

            {/* Log Form */}
            {showLogForm && (
                <Card className="space-y-4">
                    <h2 className="text-display-md text-slate-900">Log Symptom</h2>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1.5">
                            What's bothering you?
                        </label>
                        <input
                            type="text"
                            className="input"
                            placeholder="e.g., Headache, Nausea, Dizziness"
                            value={newSymptom.symptom}
                            onChange={(e) => setNewSymptom({ ...newSymptom, symptom: e.target.value })}
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-3">
                            Severity: {severityLabels[newSymptom.severity - 1]}
                        </label>
                        <div className="flex justify-between gap-2">
                            {[1, 2, 3, 4, 5].map(level => (
                                <button
                                    key={level}
                                    onClick={() => setNewSymptom({ ...newSymptom, severity: level })}
                                    className={`
                    flex-1 h-12 rounded-button font-medium transition-all
                    ${newSymptom.severity === level
                                            ? 'bg-mint-500 text-white'
                                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}
                  `}
                                >
                                    {level}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1.5">
                            Notes (optional)
                        </label>
                        <textarea
                            className="input min-h-[100px]"
                            placeholder="Any additional details..."
                            value={newSymptom.notes}
                            onChange={(e) => setNewSymptom({ ...newSymptom, notes: e.target.value })}
                        />
                    </div>

                    <div className="flex gap-3">
                        <Button
                            fullWidth
                            onClick={handleLogSymptom}
                            disabled={!newSymptom.symptom}
                        >
                            Save
                        </Button>
                        <Button variant="secondary" fullWidth onClick={() => setShowLogForm(false)}>
                            Cancel
                        </Button>
                    </div>
                </Card>
            )}

            {/* Symptoms List */}
            {loading ? (
                <div className="space-y-3">
                    {[1, 2, 3].map(i => (
                        <div key={i} className="skeleton h-20 rounded-card" />
                    ))}
                </div>
            ) : symptoms.length > 0 ? (
                <div className="space-y-3">
                    {symptoms.map(symptom => (
                        <Card key={symptom._id}>
                            <div className="flex items-start gap-4">
                                <div className={`severity-dot severity-${symptom.severity} mt-2`} />
                                <div className="flex-1">
                                    <div className="flex justify-between items-start">
                                        <h3 className="font-medium text-slate-900">{symptom.symptom}</h3>
                                        <span className="text-caption text-slate-500">
                                            {format(new Date(symptom.createdAt), 'MMM d, h:mm a')}
                                        </span>
                                    </div>
                                    <p className="text-body-sm text-slate-500 mt-1">
                                        Severity: {severityLabels[symptom.severity - 1]}
                                    </p>
                                    {symptom.notes && (
                                        <p className="text-body-sm text-slate-600 mt-2">{symptom.notes}</p>
                                    )}
                                </div>
                            </div>
                        </Card>
                    ))}
                </div>
            ) : (
                <Card className="text-center py-12">
                    <p className="text-5xl mb-4">📊</p>
                    <h3 className="text-display-md text-slate-900 mb-2">No symptoms logged</h3>
                    <p className="text-body-md text-slate-600 mb-6">
                        Track how you're feeling to share with your doctor.
                    </p>
                    <Button onClick={() => setShowLogForm(true)}>
                        Log First Symptom
                    </Button>
                </Card>
            )}
        </div>
    );
}

export default SymptomsPage;
