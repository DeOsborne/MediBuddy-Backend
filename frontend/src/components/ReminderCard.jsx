import { useState } from 'react';

/**
 * Reminder Card Component
 * 
 * Green banner showing medication reminder with Taken/Snooze/Skip actions.
 */
export function ReminderCard({
    medication,
    time,
    onTaken,
    onSnooze,
    onSkip,
    expanded = false
}) {
    const [isExpanded, setIsExpanded] = useState(expanded);

    return (
        <div className="bg-gradient-to-r from-mint-500 to-teal-500 rounded-2xl p-4 text-white shadow-lg">
            <div
                className="flex items-center justify-between cursor-pointer"
                onClick={() => setIsExpanded(!isExpanded)}
            >
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
                        <CheckIcon className="w-5 h-5" />
                    </div>
                    <div>
                        <p className="font-medium">Take {medication} at {time}</p>
                    </div>
                </div>
                <ChevronIcon
                    className={`w-5 h-5 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                />
            </div>

            {/* Expanded actions */}
            {isExpanded && (
                <div className="mt-4 pt-4 border-t border-white/20 flex gap-2">
                    <button
                        onClick={onTaken}
                        className="flex-1 bg-white text-mint-600 py-2.5 px-4 rounded-xl font-medium flex items-center justify-center gap-2 hover:bg-mint-50 transition-colors"
                    >
                        <CheckIcon className="w-4 h-4" />
                        Taken
                    </button>
                    <button
                        onClick={onSnooze}
                        className="flex-1 bg-white/20 text-white py-2.5 px-4 rounded-xl font-medium flex items-center justify-center gap-2 hover:bg-white/30 transition-colors backdrop-blur-sm"
                    >
                        <ClockIcon className="w-4 h-4" />
                        Snooze
                    </button>
                    <button
                        onClick={onSkip}
                        className="flex-1 bg-white/20 text-white py-2.5 px-4 rounded-xl font-medium flex items-center justify-center gap-2 hover:bg-white/30 transition-colors backdrop-blur-sm"
                    >
                        <XIcon className="w-4 h-4" />
                        Skip
                    </button>
                </div>
            )}
        </div>
    );
}

function CheckIcon({ className }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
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

function XIcon({ className }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
        </svg>
    );
}

function ChevronIcon({ className }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
        </svg>
    );
}

export default ReminderCard;
