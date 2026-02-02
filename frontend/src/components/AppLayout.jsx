import { BottomNavigation } from './BottomNavigation';

/**
 * App Layout Component
 * 
 * Wraps pages with bottom navigation and safe area handling.
 */
export function AppLayout({ children, hideNav = false }) {
    return (
        <div className="min-h-screen bg-gradient-to-b from-mint-50 to-white">
            {/* Main content area */}
            <main className={`${hideNav ? '' : 'pb-20'}`}>
                {children}
            </main>

            {/* Bottom navigation */}
            {!hideNav && <BottomNavigation />}
        </div>
    );
}

/**
 * Page Header Component
 */
export function PageHeader({
    title,
    subtitle,
    rightAction,
    leftAction,
    className = ''
}) {
    return (
        <header className={`flex items-center justify-between px-4 py-4 ${className}`}>
            {leftAction && (
                <div className="w-10 flex justify-start">
                    {leftAction}
                </div>
            )}
            <div className={`flex-1 ${leftAction ? 'text-center' : ''}`}>
                {subtitle && (
                    <p className="text-sm text-slate-500">{subtitle}</p>
                )}
                <h1 className="text-xl font-bold text-slate-900">{title}</h1>
            </div>
            {rightAction && (
                <div className="w-10 flex justify-end">
                    {rightAction}
                </div>
            )}
        </header>
    );
}

/**
 * Section Header Component
 */
export function SectionHeader({
    title,
    action,
    actionLabel = 'View more',
    className = ''
}) {
    return (
        <div className={`flex items-center justify-between mb-4 ${className}`}>
            <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
            {action && (
                <button
                    onClick={action}
                    className="text-sm text-mint-600 font-medium hover:text-mint-700"
                >
                    {actionLabel}
                </button>
            )}
        </div>
    );
}

/**
 * Empty State Component
 */
export function EmptyState({
    icon,
    title,
    message,
    action,
    actionLabel,
    className = ''
}) {
    return (
        <div className={`text-center py-12 px-6 ${className}`}>
            {icon && (
                <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    {icon}
                </div>
            )}
            <h3 className="text-lg font-medium text-slate-900 mb-2">{title}</h3>
            <p className="text-slate-500 mb-6">{message}</p>
            {action && (
                <button
                    onClick={action}
                    className="px-6 py-2.5 bg-mint-500 text-white rounded-xl font-medium hover:bg-mint-600 transition-colors"
                >
                    {actionLabel}
                </button>
            )}
        </div>
    );
}

export default AppLayout;
