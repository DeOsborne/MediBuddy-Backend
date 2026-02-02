/**
 * Card Component
 * 
 * Reusable card container.
 */
export function Card({
    children,
    interactive = false,
    padding = 'md',
    className = '',
    onClick,
    ...props
}) {
    const paddings = {
        none: '',
        sm: 'p-3',
        md: 'p-5',
        lg: 'p-6'
    };

    return (
        <div
            className={`
        bg-white rounded-card shadow-card
        ${paddings[padding]}
        ${interactive ? 'transition-transform duration-200 active:scale-[0.98] cursor-pointer' : ''}
        ${className}
      `}
            onClick={onClick}
            role={interactive ? 'button' : undefined}
            tabIndex={interactive ? 0 : undefined}
            {...props}
        >
            {children}
        </div>
    );
}
