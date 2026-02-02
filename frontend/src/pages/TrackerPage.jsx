import { useState, useMemo } from 'react';
import { format, startOfWeek, addDays, isSameDay, isToday } from 'date-fns';
import { PageHeader, Card, MedicationProgressDots, SymptomTrendChart } from '../components';

/**
 * Tracker Page
 * 
 * Combined medication and symptom calendar/timeline view.
 */
function TrackerPage() {
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [activeTab, setActiveTab] = useState('medications'); // 'medications' | 'symptoms'

    // Generate week days
    const weekDays = useMemo(() => {
        const start = startOfWeek(selectedDate, { weekStartsOn: 1 });
        return Array.from({ length: 7 }, (_, i) => addDays(start, i));
    }, [selectedDate]);

    // Mock data
    const medicationsForDay = [
        { id: 1, name: 'Paracetamol', dosage: '500mg', time: '08:00', status: 'taken' },
        { id: 2, name: 'Vitamin D3', dosage: '1000 IU', time: '09:00', status: 'taken' },
        { id: 3, name: 'Blood Pressure Meds', dosage: '5mg', time: '14:00', status: 'pending' }
    ];

    const symptomsForDay = [
        { id: 1, name: 'Headache', severity: 2, time: '10:30' },
        { id: 2, name: 'Fatigue', severity: 3, time: '15:00' }
    ];

    return (
        <div className="min-h-screen bg-gradient-to-b from-mint-50 to-white pb-20">
            <PageHeader
                title="Tracker"
                subtitle={format(selectedDate, 'MMMM yyyy')}
            />

            {/* Week calendar */}
            <div className="px-4 pb-4">
                <div className="bg-white rounded-2xl p-4 shadow-sm">
                    <div className="flex justify-between">
                        {weekDays.map((day) => (
                            <button
                                key={day.toISOString()}
                                onClick={() => setSelectedDate(day)}
                                className={`flex flex-col items-center p-2 rounded-xl transition-colors ${isSameDay(day, selectedDate)
                                        ? 'bg-mint-500 text-white'
                                        : isToday(day)
                                            ? 'bg-mint-100 text-mint-700'
                                            : 'text-slate-600 hover:bg-slate-100'
                                    }`}
                            >
                                <span className="text-xs mb-1">{format(day, 'EEE')}</span>
                                <span className="text-lg font-medium">{format(day, 'd')}</span>
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Tab switcher */}
            <div className="px-4 pb-4">
                <div className="bg-slate-100 rounded-xl p-1 flex">
                    <button
                        onClick={() => setActiveTab('medications')}
                        className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${activeTab === 'medications'
                                ? 'bg-white text-mint-600 shadow-sm'
                                : 'text-slate-600'
                            }`}
                    >
                        Medications
                    </button>
                    <button
                        onClick={() => setActiveTab('symptoms')}
                        className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${activeTab === 'symptoms'
                                ? 'bg-white text-mint-600 shadow-sm'
                                : 'text-slate-600'
                            }`}
                    >
                        Symptoms
                    </button>
                </div>
            </div>

            {/* Content */}
            <div className="px-4 space-y-4">
                {activeTab === 'medications' ? (
                    <>
                        {/* Summary */}
                        <Card className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-slate-500">Today's Progress</p>
                                <p className="text-2xl font-bold text-slate-900">
                                    {medicationsForDay.filter(m => m.status === 'taken').length}/{medicationsForDay.length}
                                </p>
                            </div>
                            <MedicationProgressDots
                                days={medicationsForDay.map(m => ({ day: '', status: m.status }))}
                            />
                        </Card>

                        {/* Medication list */}
                        <div className="space-y-3">
                            {medicationsForDay.map((med) => (
                                <MedicationItem key={med.id} medication={med} />
                            ))}
                        </div>
                    </>
                ) : (
                    <>
                        {/* Symptom trend */}
                        <Card>
                            <h3 className="font-medium text-slate-900 mb-3">Weekly Trend</h3>
                            <SymptomTrendChart height={100} />
                        </Card>

                        {/* Symptom list */}
                        <div className="space-y-3">
                            {symptomsForDay.length > 0 ? (
                                symptomsForDay.map((symptom) => (
                                    <SymptomItem key={symptom.id} symptom={symptom} />
                                ))
                            ) : (
                                <Card className="text-center py-8">
                                    <p className="text-slate-500">No symptoms logged for this day</p>
                                </Card>
                            )}
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}

function MedicationItem({ medication }) {
    const statusStyles = {
        taken: 'bg-mint-100 text-mint-700 border-mint-200',
        missed: 'bg-red-100 text-red-700 border-red-200',
        pending: 'bg-slate-100 text-slate-700 border-slate-200'
    };

    const statusIcon = {
        taken: '✓',
        missed: '✗',
        pending: '○'
    };

    return (
        <Card className="flex items-center gap-4">
            <div className={`w-10 h-10 rounded-full border-2 flex items-center justify-center ${statusStyles[medication.status]}`}>
                <span className="font-medium">{statusIcon[medication.status]}</span>
            </div>
            <div className="flex-1">
                <h3 className="font-medium text-slate-900">{medication.name}</h3>
                <p className="text-sm text-slate-500">{medication.dosage}</p>
            </div>
            <div className="text-right">
                <p className={`font-medium ${medication.status === 'taken' ? 'text-mint-600' : 'text-slate-600'}`}>
                    {medication.time}
                </p>
            </div>
        </Card>
    );
}

function SymptomItem({ symptom }) {
    const severityColors = {
        1: 'bg-green-100 text-green-700',
        2: 'bg-yellow-100 text-yellow-700',
        3: 'bg-orange-100 text-orange-700',
        4: 'bg-red-100 text-red-700',
        5: 'bg-red-200 text-red-800'
    };

    const severityLabels = {
        1: 'Mild',
        2: 'Light',
        3: 'Moderate',
        4: 'Severe',
        5: 'Very Severe'
    };

    return (
        <Card className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center">
                <span className="text-lg">🤕</span>
            </div>
            <div className="flex-1">
                <h3 className="font-medium text-slate-900">{symptom.name}</h3>
                <p className="text-sm text-slate-500">{symptom.time}</p>
            </div>
            <span className={`px-3 py-1 rounded-full text-xs font-medium ${severityColors[symptom.severity]}`}>
                {severityLabels[symptom.severity]}
            </span>
        </Card>
    );
}

export default TrackerPage;
