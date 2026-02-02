/**
 * Button Component
 * 
 * Reusable button with variants.
 */
export function Button({
    children,
    variant = 'primary',
    size = 'md',
    disabled = false,
    loading = false,
    fullWidth = false,
    type = 'button',
    onClick,
    className = '',
    ...props
}) {
    const baseClasses = 'inline-flex items-center justify-center font-medium rounded-button transition-all duration-200 active:scale-95 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100';

    const variants = {
        primary: 'bg-mint-500 text-white hover:bg-mint-600 shadow-button focus:ring-mint-500',
        secondary: 'bg-white text-mint-700 border border-mint-200 hover:bg-mint-50 focus:ring-mint-500',
        ghost: 'text-mint-600 hover:bg-mint-100 focus:ring-mint-500',
        danger: 'bg-coral-500 text-white hover:bg-coral-600 focus:ring-coral-500'
    };

    const sizes = {
        sm: 'px-4 py-2 text-sm min-h-[36px]',
        md: 'px-6 py-3 text-base min-h-touch',
        lg: 'px-8 py-4 text-lg min-h-[52px]'
    };

    return (
        <button
            type={type}
            disabled={disabled || loading}
            onClick={onClick}
            className={`
        ${baseClasses}
        ${variants[variant]}
        ${sizes[size]}
        ${fullWidth ? 'w-full' : ''}
        ${className}
      `}
            {...props}
        >
            {loading ? (
                <>
                    <span className="spinner mr-2" />
                    Loading...
                </>
            ) : (
                children
            )}
        </button>
    );
}
