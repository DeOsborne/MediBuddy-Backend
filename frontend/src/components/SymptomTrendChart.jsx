/**
 * Symptom Trend Chart Component
 * 
 * Simple SVG line chart for symptom severity over time.
 */
export function SymptomTrendChart({
    data = [],
    height = 80,
    className = '',
    showDots = true,
    color = '#10B981'
}) {
    // Default data if none provided
    const defaultData = [
        { day: 'Mon', value: 2 },
        { day: 'Tue', value: 3 },
        { day: 'Wed', value: 2 },
        { day: 'Thu', value: 4 },
        { day: 'Fri', value: 3 },
        { day: 'Sat', value: 2 },
        { day: 'Sun', value: 1 }
    ];

    const chartData = data.length > 0 ? data : defaultData;
    const width = 200;
    const padding = 10;

    // Calculate points
    const maxValue = Math.max(...chartData.map(d => d.value), 5);
    const minValue = 0;

    const getX = (index) => {
        const usableWidth = width - padding * 2;
        return padding + (index / (chartData.length - 1)) * usableWidth;
    };

    const getY = (value) => {
        const usableHeight = height - padding * 2;
        return height - padding - ((value - minValue) / (maxValue - minValue)) * usableHeight;
    };

    // Create path
    const pathPoints = chartData.map((point, index) =>
        `${index === 0 ? 'M' : 'L'} ${getX(index)} ${getY(point.value)}`
    ).join(' ');

    // Create gradient area
    const areaPath = `${pathPoints} L ${getX(chartData.length - 1)} ${height - padding} L ${getX(0)} ${height - padding} Z`;

    return (
        <div className={`relative ${className}`}>
            <svg
                viewBox={`0 0 ${width} ${height}`}
                className="w-full h-auto"
                preserveAspectRatio="none"
            >
                <defs>
                    <linearGradient id="chartGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" stopColor={color} stopOpacity="0.3" />
                        <stop offset="100%" stopColor={color} stopOpacity="0.05" />
                    </linearGradient>
                </defs>

                {/* Grid lines */}
                {[1, 2, 3, 4].map((i) => (
                    <line
                        key={i}
                        x1={padding}
                        y1={getY(i)}
                        x2={width - padding}
                        y2={getY(i)}
                        stroke="#E2E8F0"
                        strokeWidth="0.5"
                        strokeDasharray="4 2"
                    />
                ))}

                {/* Area fill */}
                <path
                    d={areaPath}
                    fill="url(#chartGradient)"
                />

                {/* Line */}
                <path
                    d={pathPoints}
                    fill="none"
                    stroke={color}
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />

                {/* Dots */}
                {showDots && chartData.map((point, index) => (
                    <circle
                        key={index}
                        cx={getX(index)}
                        cy={getY(point.value)}
                        r="3"
                        fill="white"
                        stroke={color}
                        strokeWidth="2"
                    />
                ))}
            </svg>
        </div>
    );
}

/**
 * Mini sparkline chart for dashboard cards
 */
export function SymptomSparkline({
    data = [],
    color = '#10B981',
    className = ''
}) {
    const defaultData = [3, 4, 2, 5, 3, 4, 2];
    const chartData = data.length > 0 ? data : defaultData;

    const width = 60;
    const height = 24;
    const padding = 2;

    const maxValue = Math.max(...chartData, 5);

    const points = chartData.map((value, index) => {
        const x = padding + (index / (chartData.length - 1)) * (width - padding * 2);
        const y = height - padding - (value / maxValue) * (height - padding * 2);
        return `${x},${y}`;
    }).join(' ');

    return (
        <svg viewBox={`0 0 ${width} ${height}`} className={`w-full h-6 ${className}`}>
            <polyline
                points={points}
                fill="none"
                stroke={color}
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}

export default SymptomTrendChart;
