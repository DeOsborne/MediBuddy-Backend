import { useState, useEffect } from 'react';
import { Card, Button, Input } from '../components/ui';

/**
 * Medications Page
 * 
 * List and manage medications.
 */
function MedicationsPage() {
    const [medications, setMedications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showAddForm, setShowAddForm] = useState(false);

    useEffect(() => {
        // TODO: Fetch medications from API
        setMedications([
            {
                _id: '1',
                name: 'Vitamin D3',
                dosage: '1000 IU',
                times: ['08:00'],
                isActive: true
            },
            {
                _id: '2',
                name: 'Blood Pressure Medication',
                dosage: '5mg',
                times: ['09:00', '21:00'],
                isActive: true
            },
            {
                _id: '3',
                name: 'Multivitamin',
                dosage: '1 tablet',
                times: ['14:00'],
                isActive: true
            }
        ]);
        setLoading(false);
    }, []);

    return (
        <div className="px-4 py-6 space-y-6">
            {/* Header */}
            <header className="flex justify-between items-center">
                <h1 className="text-display-lg text-slate-900">Medications</h1>
                <Button variant="secondary" size="sm" onClick={() => setShowAddForm(true)}>
                    + Add
                </Button>
            </header>

            {/* Add Form Modal */}
            {showAddForm && (
                <Card className="space-y-4">
                    <h2 className="text-display-md text-slate-900">Add Medication</h2>
                    <Input label="Medication Name" placeholder="e.g., Aspirin" />
                    <Input label="Dosage" placeholder="e.g., 100mg" />
                    <Input label="Reminder Time" type="time" />
                    <div className="flex gap-3">
                        <Button fullWidth onClick={() => setShowAddForm(false)}>
                            Save
                        </Button>
                        <Button variant="secondary" fullWidth onClick={() => setShowAddForm(false)}>
                            Cancel
                        </Button>
                    </div>
                </Card>
            )}

            {/* Medications List */}
            {loading ? (
                <div className="space-y-3">
                    {[1, 2, 3].map(i => (
                        <div key={i} className="skeleton h-24 rounded-card" />
                    ))}
                </div>
            ) : medications.length > 0 ? (
                <div className="space-y-3">
                    {medications.map(med => (
                        <Card key={med._id} interactive>
                            <div className="flex items-start gap-4">
                                <div className="w-12 h-12 rounded-full bg-mint-100 flex items-center justify-center flex-shrink-0">
                                    <span className="text-2xl">💊</span>
                                </div>
                                <div className="flex-1">
                                    <h3 className="font-medium text-slate-900">{med.name}</h3>
                                    <p className="text-body-sm text-slate-500">{med.dosage}</p>
                                    <div className="flex flex-wrap gap-2 mt-2">
                                        {med.times.map((time, i) => (
                                            <span key={i} className="chip-mint">
                                                {time}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                                <div className={`w-2 h-2 rounded-full ${med.isActive ? 'bg-mint-500' : 'bg-slate-300'}`} />
                            </div>
                        </Card>
                    ))}
                </div>
            ) : (
                <Card className="text-center py-12">
                    <p className="text-5xl mb-4">💊</p>
                    <h3 className="text-display-md text-slate-900 mb-2">No medications yet</h3>
                    <p className="text-body-md text-slate-600 mb-6">
                        Add your first medication to start getting reminders.
                    </p>
                    <Button onClick={() => setShowAddForm(true)}>
                        Add Medication
                    </Button>
                </Card>
            )}
        </div>
    );
}

export default MedicationsPage;
