import { useState } from 'react';
import { PageHeader, EmptyState } from '../components';

/**
 * Messages Page
 * 
 * Placeholder for future messaging/communication features.
 */
function MessagesPage() {
    const [messages] = useState([]);

    return (
        <div className="min-h-screen bg-gradient-to-b from-mint-50 to-white pb-20">
            <PageHeader
                title="Messages"
                rightAction={
                    <button className="w-10 h-10 rounded-full bg-white shadow-sm flex items-center justify-center">
                        <PlusIcon className="w-5 h-5 text-mint-600" />
                    </button>
                }
            />

            <div className="px-4">
                {messages.length === 0 ? (
                    <EmptyState
                        icon={<MessageIcon className="w-8 h-8 text-slate-400" />}
                        title="No messages yet"
                        message="Stay connected with your healthcare providers and caregivers. Messages will appear here."
                        actionLabel="Coming Soon"
                    />
                ) : (
                    <div className="space-y-3">
                        {/* Messages will be displayed here */}
                    </div>
                )}

                {/* Feature preview cards */}
                <div className="mt-8 space-y-4">
                    <h2 className="text-lg font-semibold text-slate-900">Coming Soon</h2>

                    <FeatureCard
                        icon={<DoctorIcon className="w-6 h-6 text-mint-500" />}
                        title="Provider Messages"
                        description="Communicate directly with your healthcare providers"
                    />

                    <FeatureCard
                        icon={<CaregiverIcon className="w-6 h-6 text-mint-500" />}
                        title="Caregiver Updates"
                        description="Share health updates with family members"
                    />

                    <FeatureCard
                        icon={<ReminderNotifIcon className="w-6 h-6 text-mint-500" />}
                        title="Smart Reminders"
                        description="Receive personalized health tips and reminders"
                    />
                </div>
            </div>
        </div>
    );
}

function FeatureCard({ icon, title, description }) {
    return (
        <div className="bg-white rounded-2xl p-4 border border-slate-100 flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-mint-50 flex items-center justify-center">
                {icon}
            </div>
            <div>
                <h3 className="font-medium text-slate-900">{title}</h3>
                <p className="text-sm text-slate-500">{description}</p>
            </div>
        </div>
    );
}

// Icons
function PlusIcon({ className }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
        </svg>
    );
}

function MessageIcon({ className }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.41 20.97a5.969 5.969 0 01-.474-.065 4.48 4.48 0 00.978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z" />
        </svg>
    );
}

function DoctorIcon({ className }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
        </svg>
    );
}

function CaregiverIcon({ className }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M18 18.72a9.094 9.094 0 003.741-.479 3 3 0 00-4.682-2.72m.94 3.198l.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0112 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 016 18.719m12 0a5.971 5.971 0 00-.941-3.197m0 0A5.995 5.995 0 0012 12.75a5.995 5.995 0 00-5.058 2.772m0 0a3 3 0 00-4.681 2.72 8.986 8.986 0 003.74.477m.94-3.197a5.971 5.971 0 00-.94 3.197M15 6.75a3 3 0 11-6 0 3 3 0 016 0zm6 3a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0zm-13.5 0a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z" />
        </svg>
    );
}

function ReminderNotifIcon({ className }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0" />
        </svg>
    );
}

export default MessagesPage;
