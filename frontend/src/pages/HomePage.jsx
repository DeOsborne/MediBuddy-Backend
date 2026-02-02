import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import {
    Card,
    ProfileAvatar,
    ReminderCard,
    MedicationProgressDots,
    SymptomTrendChart,
    AppointmentCard,
    HealthMetricsGrid,
    SectionHeader
} from '../components';
import { format, addDays } from 'date-fns';
import { getLatestMetric, getMetricTrends } from '../api/healthMetrics';
import { getUpcomingAppointments } from '../api/appointments';
import { get, post } from '../api/client';

/**
 * Home Page
 * 
 * Dashboard matching MediBuddy_UI design with reminders,
 * symptom trends, appointments, and health metrics.
 */
function HomePage() {
    const { user, activeProfile } = useAuth();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Data states
    const [currentReminder, setCurrentReminder] = useState(null);
    const [medications, setMedications] = useState([]);
    const [upcomingAppointment, setUpcomingAppointment] = useState(null);
    const [healthMetrics, setHealthMetrics] = useState({
        steps: { value: '--', label: '', trend: [] },
        sleep: { value: '--', label: '', trend: [] },
        weight: { value: '--', unit: 'kg', label: '', trend: [] }
    });
    const [symptomTrend, setSymptomTrend] = useState([]);

    // Mock data fallback
    const mockData = {
        reminder: { medication: 'paracetamol', time: '3:00 PM' },
        medications: [{ name: 'Paracetamol', progress: Array(7).fill({ status: 'taken' }) }],
        appointment: { doctor: 'Dr. Faruq', specialty: 'Dentist', date: 'Wednesday', time: '12:00', location: 'Beverly Hills, New York' },
        healthMetrics: {
            steps: { value: '7,654', label: 'Good', trend: [65, 70, 55, 80, 75, 68, 76] },
            sleep: { value: '7h 45m', label: 'Fair', trend: [7, 6.5, 8, 7.5, 6, 7, 7.5] },
            weight: { value: '76.9', unit: 'kg', label: '', trend: [77, 77.2, 77, 76.8, 76.9, 76.9, 76.9] }
        },
        symptomTrend: [
            { day: 'Mon', value: 2 }, { day: 'Tue', value: 3 }, { day: 'Wed', value: 2 },
            { day: 'Thu', value: 4 }, { day: 'Fri', value: 3 }, { day: 'Sat', value: 2 }, { day: 'Sun', value: 1 }
        ]
    };

    // Fetch data from APIs
    const fetchData = useCallback(async () => {
        if (!activeProfile?._id) {
            // Use mock data if no profile
            setCurrentReminder(mockData.reminder);
            setMedications(mockData.medications);
            setUpcomingAppointment(mockData.appointment);
            setHealthMetrics(mockData.healthMetrics);
            setSymptomTrend(mockData.symptomTrend);
            setLoading(false);
            return;
        }

        try {
            const profileId = activeProfile._id;

            // Fetch all data in parallel
            const [remindersRes, appointmentsRes, metricsRes] = await Promise.allSettled([
                get(`/api/reminders/${profileId}/pending`),
                getUpcomingAppointments(profileId, 7),
                Promise.all([
                    getMetricTrends(profileId, 'steps', 'week'),
                    getMetricTrends(profileId, 'sleep', 'week'),
                    getMetricTrends(profileId, 'weight', 'week')
                ])
            ]);

            // Process reminders
            if (remindersRes.status === 'fulfilled' && remindersRes.value?.length > 0) {
                const reminder = remindersRes.value[0];
                setCurrentReminder({
                    id: reminder._id,
                    medication: reminder.medication?.name,
                    time: format(new Date(reminder.scheduledTime), 'h:mm a')
                });
            } else {
                setCurrentReminder(mockData.reminder);
            }

            // Process appointments
            if (appointmentsRes.status === 'fulfilled' && appointmentsRes.value?.length > 0) {
                const apt = appointmentsRes.value[0];
                setUpcomingAppointment({
                    id: apt._id,
                    doctor: apt.doctor?.name,
                    specialty: apt.doctor?.specialty,
                    date: format(new Date(apt.dateTime), 'EEEE'),
                    time: format(new Date(apt.dateTime), 'HH:mm'),
                    location: apt.location?.address || apt.location?.name
                });
            } else {
                setUpcomingAppointment(mockData.appointment);
            }

            // Process health metrics
            if (metricsRes.status === 'fulfilled') {
                const [steps, sleep, weight] = metricsRes.value;
                setHealthMetrics({
                    steps: steps?.data?.length ? {
                        value: steps.data[steps.data.length - 1]?.value?.toLocaleString() || '--',
                        label: 'Good',
                        trend: steps.data.map(d => d.value)
                    } : mockData.healthMetrics.steps,
                    sleep: sleep?.data?.length ? {
                        value: `${Math.floor(sleep.data[sleep.data.length - 1]?.value || 0)}h ${Math.round((sleep.data[sleep.data.length - 1]?.value % 1) * 60)}m`,
                        label: 'Fair',
                        trend: sleep.data.map(d => d.value)
                    } : mockData.healthMetrics.sleep,
                    weight: weight?.data?.length ? {
                        value: (weight.data[weight.data.length - 1]?.value || 0).toFixed(1),
                        unit: 'kg',
                        label: '',
                        trend: weight.data.map(d => d.value)
                    } : mockData.healthMetrics.weight
                });
            } else {
                setHealthMetrics(mockData.healthMetrics);
            }

            // Use mock symptom trend for now
            setSymptomTrend(mockData.symptomTrend);
            setMedications(mockData.medications);

        } catch (err) {
            console.error('Error fetching home data:', err);
            setError(err.message);
            // Fall back to mock data
            setCurrentReminder(mockData.reminder);
            setMedications(mockData.medications);
            setUpcomingAppointment(mockData.appointment);
            setHealthMetrics(mockData.healthMetrics);
            setSymptomTrend(mockData.symptomTrend);
        } finally {
            setLoading(false);
        }
    }, [activeProfile]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const handleReminderAction = async (action) => {
        if (!currentReminder?.id || !activeProfile?._id) {
            console.log(`Mock: Medication ${action}`);
            return;
        }

        try {
            await post(`/api/reminders/${activeProfile._id}/${currentReminder.id}/acknowledge`, {
                action,
                snoozeMinutes: action === 'snoozed' ? 15 : undefined
            });
            fetchData(); // Refresh data
        } catch (err) {
            console.error(`Error ${action} reminder:`, err);
        }
    };

    const handleReminderTaken = () => handleReminderAction('taken');
    const handleReminderSnooze = () => handleReminderAction('snoozed');
    const handleReminderSkip = () => handleReminderAction('skipped');

    if (loading) {
        return (
            <div className="px-4 py-6 space-y-6">
                <div className="skeleton h-16 rounded-2xl" />
                <div className="skeleton h-24 rounded-2xl" />
                <div className="skeleton h-48 rounded-2xl" />
                <div className="skeleton h-32 rounded-2xl" />
            </div>
        );
    }

    return (
        <div className="px-4 py-6 space-y-6">
            {/* Header with profile */}
            <header className="flex items-center justify-between">
                <ProfileAvatar
                    name={user?.name || 'Ekundayo'}
                    avatar={user?.avatar}
                    showGreeting
                    size="md"
                />
                <div className="flex items-center gap-2">
                    <button className="w-10 h-10 rounded-full bg-white shadow-sm flex items-center justify-center hover:bg-slate-50 transition-colors">
                        <SearchIcon className="w-5 h-5 text-slate-600" />
                    </button>
                    <button className="w-10 h-10 rounded-full bg-white shadow-sm flex items-center justify-center hover:bg-slate-50 transition-colors relative">
                        <BellIcon className="w-5 h-5 text-slate-600" />
                        <span className="absolute top-2 right-2 w-2 h-2 bg-mint-500 rounded-full" />
                    </button>
                </div>
            </header>

            {/* Medications section */}
            <section>
                <div className="flex items-center justify-between mb-3">
                    <h2 className="text-lg font-semibold text-slate-900">Medications</h2>
                    <Link to="/medications" className="text-mint-600 text-sm font-medium">
                        <PlusIcon className="w-5 h-5" />
                    </Link>
                </div>

                <Card className="mb-3">
                    <div className="flex items-center justify-between">
                        <span className="font-medium text-slate-900">Paracetamol</span>
                        <MedicationProgressDots days={medications[0]?.progress} />
                    </div>
                </Card>

                {/* Current reminder */}
                <ReminderCard
                    medication={currentReminder.medication}
                    time={currentReminder.time}
                    onTaken={handleReminderTaken}
                    onSnooze={handleReminderSnooze}
                    onSkip={handleReminderSkip}
                    expanded={true}
                />
            </section>

            {/* Symptom Track and Appointments grid */}
            <section className="grid grid-cols-2 gap-4">
                {/* Symptom Track */}
                <Card className="col-span-1">
                    <h3 className="font-semibold text-slate-900 mb-1">Symptom Track</h3>
                    <p className="text-sm text-slate-500 mb-3">Malaria Symptoms</p>
                    <SymptomTrendChart data={symptomTrend} height={60} />
                    <button
                        onClick={() => navigate('/symptoms')}
                        className="w-full mt-3 py-2 border-2 border-mint-500 text-mint-600 rounded-xl font-medium text-sm hover:bg-mint-50 transition-colors"
                    >
                        Log Symptoms
                    </button>
                </Card>

                {/* Appointment */}
                <Card className="col-span-1">
                    <h3 className="font-semibold text-slate-900 mb-2">Appointments</h3>
                    <div className="flex items-center gap-2 mb-2">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-mint-400 to-teal-500 flex items-center justify-center">
                            <span className="text-white text-xs font-medium">DF</span>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-slate-900">{upcomingAppointment.doctor}</p>
                            <p className="text-xs text-slate-500">{upcomingAppointment.specialty}</p>
                        </div>
                    </div>
                    <div className="space-y-1 text-xs text-slate-600">
                        <div className="flex items-center gap-1">
                            <CalendarIcon className="w-3 h-3 text-mint-500" />
                            <span>{upcomingAppointment.date}</span>
                        </div>
                        <div className="flex items-center gap-1">
                            <ClockIcon className="w-3 h-3 text-mint-500" />
                            <span>{upcomingAppointment.time}</span>
                        </div>
                        <div className="flex items-center gap-1">
                            <LocationIcon className="w-3 h-3 text-mint-500" />
                            <span className="truncate">{upcomingAppointment.location}</span>
                        </div>
                    </div>
                    <button
                        onClick={() => navigate('/summary')}
                        className="w-full mt-3 py-2 border-2 border-mint-500 text-mint-600 rounded-xl font-medium text-sm hover:bg-mint-50 transition-colors"
                    >
                        View Summary
                    </button>
                </Card>
            </section>

            {/* Trends section (Health Metrics) */}
            <section>
                <SectionHeader
                    title="Trends"
                    action={() => navigate('/tracker')}
                    actionLabel="View more"
                />
                <HealthMetricsGrid
                    steps={healthMetrics.steps}
                    sleep={healthMetrics.sleep}
                    weight={healthMetrics.weight}
                    onMetricClick={(type) => console.log('Clicked:', type)}
                />
            </section>
        </div>
    );
}

// Icons
function SearchIcon({ className }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
        </svg>
    );
}

function BellIcon({ className }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0" />
        </svg>
    );
}

function PlusIcon({ className }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
        </svg>
    );
}

function CalendarIcon({ className }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
        </svg>
    );
}

function ClockIcon({ className }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
    );
}

function LocationIcon({ className }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
        </svg>
    );
}

export default HomePage;
