import { SymptomSparkline } from './SymptomTrendChart';

/**
 * Health Metric Card Component
 * 
 * Displays Steps, Sleep, Weight with trend sparkline.
 */
export function HealthMetricCard({
    type, // 'steps' | 'sleep' | 'weight'
    value,
    unit,
    label,
    trend = [],
    onClick,
    className = ''
}) {
    const config = getMetricConfig(type);

    return (
        <div
            className={`bg-white rounded-2xl p-4 shadow-sm border border-slate-100 cursor-pointer hover:shadow-md transition-shadow ${className}`}
            onClick={onClick}
        >
            {/* Icon */}
            <div
                className={`w-10 h-10 rounded-full flex items-center justify-center mb-3 ${config.bgColor}`}
            >
                <config.icon className={`w-5 h-5 ${config.iconColor}`} />
            </div>

            {/* Value */}
            <div className="flex items-baseline gap-1 mb-1">
                <span className="text-2xl font-bold text-slate-900">{value}</span>
                {unit && <span className="text-sm text-slate-500">{unit}</span>}
            </div>

            {/* Label and status */}
            <p className="text-sm text-slate-500 mb-2">{label || config.label}</p>

            {/* Trend sparkline */}
            {trend.length > 0 && (
                <SymptomSparkline data={trend} color={config.chartColor} />
            )}
        </div>
    );
}

function getMetricConfig(type) {
    switch (type) {
        case 'steps':
            return {
                label: 'Steps',
                icon: StepsIcon,
                bgColor: 'bg-blue-100',
                iconColor: 'text-blue-500',
                chartColor: '#3B82F6'
            };
        case 'sleep':
            return {
                label: 'Sleep',
                icon: SleepIcon,
                bgColor: 'bg-purple-100',
                iconColor: 'text-purple-500',
                chartColor: '#8B5CF6'
            };
        case 'weight':
            return {
                label: 'Weight',
                icon: WeightIcon,
                bgColor: 'bg-amber-100',
                iconColor: 'text-amber-500',
                chartColor: '#F59E0B'
            };
        default:
            return {
                label: 'Metric',
                icon: StepsIcon,
                bgColor: 'bg-slate-100',
                iconColor: 'text-slate-500',
                chartColor: '#64748B'
            };
    }
}

function StepsIcon({ className }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="currentColor">
            <path d="M13.5 5.5c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zM9.8 8.9L7 23h2.1l1.8-8 2.1 2v6h2v-7.5l-2.1-2 .6-3C14.8 12 16.8 13 19 13v-2c-1.9 0-3.5-1-4.3-2.4l-1-1.6c-.4-.6-1-1-1.7-1-.3 0-.5.1-.8.1L6 8.3V13h2V9.6l1.8-.7" />
        </svg>
    );
}

function SleepIcon({ className }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="currentColor">
            <path d="M12.34 2.02C6.59 1.82 2 6.42 2 12c0 5.52 4.48 10 10 10 3.71 0 6.93-2.02 8.66-5.02-7.51-.25-12.09-8.43-8.32-14.96z" />
        </svg>
    );
}

function WeightIcon({ className }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 3a4 4 0 0 1 4 4c0 .73-.19 1.41-.53 2H18a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V11a2 2 0 0 1 2-2h2.53A4 4 0 0 1 8 7a4 4 0 0 1 4-4zm0 2a2 2 0 0 0-2 2 2 2 0 0 0 2 2 2 2 0 0 0 2-2 2 2 0 0 0-2-2z" />
        </svg>
    );
}

/**
 * Health Metrics Grid
 */
export function HealthMetricsGrid({
    steps,
    sleep,
    weight,
    onMetricClick,
    className = ''
}) {
    return (
        <div className={`grid grid-cols-3 gap-3 ${className}`}>
            <HealthMetricCard
                type="steps"
                value={steps?.value || '0'}
                label={steps?.label || 'Good'}
                trend={steps?.trend || []}
                onClick={() => onMetricClick?.('steps')}
            />
            <HealthMetricCard
                type="sleep"
                value={sleep?.value || '0h 0m'}
                label={sleep?.label || 'Fair'}
                trend={sleep?.trend || []}
                onClick={() => onMetricClick?.('sleep')}
            />
            <HealthMetricCard
                type="weight"
                value={weight?.value || '0'}
                unit={weight?.unit || 'kg'}
                label={weight?.label || ''}
                trend={weight?.trend || []}
                onClick={() => onMetricClick?.('weight')}
            />
        </div>
    );
}

export default HealthMetricCard;
