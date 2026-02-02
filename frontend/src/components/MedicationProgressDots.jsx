/**
 * Medication Progress Dots Component
 * 
 * Weekly adherence visualization with colored dots.
 */
export function MedicationProgressDots({
    days = [],
    showLabels = false
}) {
    const defaultDays = [
        { day: 'M', status: 'taken' },
        { day: 'T', status: 'taken' },
        { day: 'W', status: 'taken' },
        { day: 'T', status: 'missed' },
        { day: 'F', status: 'taken' },
        { day: 'S', status: 'pending' },
        { day: 'S', status: 'pending' }
    ];

    const displayDays = days.length > 0 ? days : defaultDays;

    const getStatusColor = (status) => {
        switch (status) {
            case 'taken':
                return 'bg-mint-500';
            case 'missed':
                return 'bg-red-400';
            case 'pending':
                return 'bg-slate-200';
            case 'partial':
                return 'bg-amber-400';
            default:
                return 'bg-slate-200';
        }
    };

    return (
        <div className="flex items-center gap-2">
            {displayDays.map((item, index) => (
                <div key={index} className="flex flex-col items-center">
                    <div
                        className={`w-3 h-3 rounded-full ${getStatusColor(item.status)} transition-colors`}
                        title={`${item.day}: ${item.status}`}
                    />
                    {showLabels && (
                        <span className="text-xs text-slate-400 mt-1">{item.day}</span>
                    )}
                </div>
            ))}
        </div>
    );
}

/**
 * Large progress dots with percentage
 */
export function MedicationProgressLarge({
    medications = [],
    className = ''
}) {
    return (
        <div className={`space-y-3 ${className}`}>
            {medications.map((med, index) => (
                <div key={index} className="flex items-center gap-3">
                    <span className="text-sm text-slate-700 w-24 truncate">{med.name}</span>
                    <MedicationProgressDots days={med.weeklyProgress} />
                    <span className="text-sm font-medium text-mint-600 ml-auto">
                        {med.adherencePercent || 0}%
                    </span>
                </div>
            ))}
        </div>
    );
}

export default MedicationProgressDots;
