import { useState } from 'react';
import { format, addDays } from 'date-fns';
import { PageHeader, AppointmentCard, EmptyState, Card } from '../components';

/**
 * Appointments Page
 * 
 * List and manage upcoming medical appointments.
 */
function AppointmentsPage() {
    const [showAddModal, setShowAddModal] = useState(false);

    // Mock appointments data
    const [appointments] = useState([
        {
            id: 1,
            doctor: 'Dr. Faruq',
            specialty: 'Dentist',
            date: format(addDays(new Date(), 3), 'EEEE, MMMM d'),
            time: '12:00 PM',
            location: 'Beverly Hills, New York'
        },
        {
            id: 2,
            doctor: 'Dr. Adebayo',
            specialty: 'Cardiologist',
            date: format(addDays(new Date(), 7), 'EEEE, MMMM d'),
            time: '10:00 AM',
            location: 'Lagos Medical Center'
        }
    ]);

    const upcomingAppointments = appointments.filter(apt => new Date(apt.date) >= new Date());

    return (
        <div className="min-h-screen bg-gradient-to-b from-mint-50 to-white pb-20">
            <PageHeader
                title="Appointments"
                rightAction={
                    <button
                        onClick={() => setShowAddModal(true)}
                        className="w-10 h-10 rounded-full bg-mint-500 text-white shadow-lg flex items-center justify-center hover:bg-mint-600 transition-colors"
                    >
                        <PlusIcon className="w-5 h-5" />
                    </button>
                }
            />

            <div className="px-4 space-y-4">
                {/* Next appointment highlight */}
                {upcomingAppointments.length > 0 && (
                    <div className="mb-6">
                        <h2 className="text-sm font-medium text-slate-500 mb-3">NEXT APPOINTMENT</h2>
                        <AppointmentCard
                            {...upcomingAppointments[0]}
                            onViewSummary={() => console.log('View summary')}
                            className="border-2 border-mint-200 bg-gradient-to-br from-white to-mint-50"
                        />
                    </div>
                )}

                {/* Upcoming appointments */}
                {upcomingAppointments.length > 1 && (
                    <div>
                        <h2 className="text-sm font-medium text-slate-500 mb-3">UPCOMING</h2>
                        <div className="space-y-3">
                            {upcomingAppointments.slice(1).map((appointment) => (
                                <AppointmentCard
                                    key={appointment.id}
                                    {...appointment}
                                    onViewSummary={() => console.log('View summary', appointment.id)}
                                />
                            ))}
                        </div>
                    </div>
                )}

                {/* Empty state */}
                {upcomingAppointments.length === 0 && (
                    <EmptyState
                        icon={<CalendarIcon className="w-8 h-8 text-slate-400" />}
                        title="No upcoming appointments"
                        message="Schedule your next medical appointment to stay on top of your health."
                        action={() => setShowAddModal(true)}
                        actionLabel="Add Appointment"
                    />
                )}

                {/* Tips card */}
                <Card className="bg-gradient-to-br from-mint-500 to-teal-500 text-white mt-6">
                    <div className="flex items-start gap-3">
                        <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                            <LightbulbIcon className="w-5 h-5" />
                        </div>
                        <div>
                            <h3 className="font-medium mb-1">Prepare for your visit</h3>
                            <p className="text-sm text-white/80">
                                Generate a consultation summary before your appointment to make the most of your time with your doctor.
                            </p>
                        </div>
                    </div>
                </Card>
            </div>

            {/* Add Appointment Modal */}
            {showAddModal && (
                <AddAppointmentModal onClose={() => setShowAddModal(false)} />
            )}
        </div>
    );
}

function AddAppointmentModal({ onClose }) {
    const [formData, setFormData] = useState({
        doctor: '',
        specialty: '',
        date: '',
        time: '',
        location: ''
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        // TODO: Save appointment
        console.log('Save appointment:', formData);
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-end">
            <div className="bg-white w-full rounded-t-3xl p-6 max-h-[90vh] overflow-y-auto animate-slide-up">
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-bold text-slate-900">Add Appointment</h2>
                    <button
                        onClick={onClose}
                        className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center"
                    >
                        <XIcon className="w-4 h-4 text-slate-600" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">
                            Doctor Name
                        </label>
                        <input
                            type="text"
                            value={formData.doctor}
                            onChange={(e) => setFormData({ ...formData, doctor: e.target.value })}
                            className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-mint-500 focus:ring-2 focus:ring-mint-100 outline-none"
                            placeholder="e.g., Dr. Smith"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">
                            Specialty
                        </label>
                        <input
                            type="text"
                            value={formData.specialty}
                            onChange={(e) => setFormData({ ...formData, specialty: e.target.value })}
                            className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-mint-500 focus:ring-2 focus:ring-mint-100 outline-none"
                            placeholder="e.g., Cardiologist"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">
                                Date
                            </label>
                            <input
                                type="date"
                                value={formData.date}
                                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-mint-500 focus:ring-2 focus:ring-mint-100 outline-none"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">
                                Time
                            </label>
                            <input
                                type="time"
                                value={formData.time}
                                onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-mint-500 focus:ring-2 focus:ring-mint-100 outline-none"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">
                            Location
                        </label>
                        <input
                            type="text"
                            value={formData.location}
                            onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                            className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-mint-500 focus:ring-2 focus:ring-mint-100 outline-none"
                            placeholder="e.g., Medical Center, Lagos"
                        />
                    </div>

                    <button
                        type="submit"
                        className="w-full py-3 bg-mint-500 text-white rounded-xl font-medium hover:bg-mint-600 transition-colors mt-6"
                    >
                        Save Appointment
                    </button>
                </form>
            </div>
        </div>
    );
}

// Icons
function PlusIcon({ className }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
        </svg>
    );
}

function CalendarIcon({ className }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
        </svg>
    );
}

function LightbulbIcon({ className }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 18v-5.25m0 0a6.01 6.01 0 001.5-.189m-1.5.189a6.01 6.01 0 01-1.5-.189m3.75 7.478a12.06 12.06 0 01-4.5 0m3.75 2.383a14.406 14.406 0 01-3 0M14.25 18v-.192c0-.983.658-1.823 1.508-2.316a7.5 7.5 0 10-7.517 0c.85.493 1.509 1.333 1.509 2.316V18" />
        </svg>
    );
}

function XIcon({ className }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
        </svg>
    );
}

export default AppointmentsPage;
