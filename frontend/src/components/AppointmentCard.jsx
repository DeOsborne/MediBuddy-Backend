/**
 * Appointment Card Component
 * 
 * Shows doctor details, date, time, and location.
 */
export function AppointmentCard({
    doctor,
    specialty,
    date,
    time,
    location,
    avatar,
    onViewSummary,
    className = ''
}) {
    return (
        <div className={`bg-white rounded-2xl p-4 shadow-sm border border-slate-100 ${className}`}>
            {/* Doctor info */}
            <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-mint-400 to-teal-500 flex items-center justify-center overflow-hidden">
                    {avatar ? (
                        <img src={avatar} alt={doctor} className="w-full h-full object-cover" />
                    ) : (
                        <span className="text-white text-lg font-medium">
                            {doctor?.charAt(0) || 'D'}
                        </span>
                    )}
                </div>
                <div>
                    <h3 className="font-medium text-slate-900">{doctor}</h3>
                    <p className="text-sm text-slate-500">{specialty}</p>
                </div>
            </div>

            {/* Details */}
            <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm text-slate-600">
                    <CalendarIcon className="w-4 h-4 text-mint-500" />
                    <span>{date}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-slate-600">
                    <ClockIcon className="w-4 h-4 text-mint-500" />
                    <span>{time}</span>
                </div>
                {location && (
                    <div className="flex items-center gap-2 text-sm text-slate-600">
                        <LocationIcon className="w-4 h-4 text-mint-500" />
                        <span className="truncate">{location}</span>
                    </div>
                )}
            </div>

            {/* Action */}
            {onViewSummary && (
                <button
                    onClick={onViewSummary}
                    className="w-full mt-4 py-2.5 px-4 border-2 border-mint-500 text-mint-600 rounded-xl font-medium hover:bg-mint-50 transition-colors"
                >
                    View Summary
                </button>
            )}
        </div>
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

export default AppointmentCard;
