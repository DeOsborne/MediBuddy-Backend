import { forwardRef } from 'react';

/**
 * Input Component
 * 
 * Reusable input field with label and error state.
 */
export const Input = forwardRef(({
    label,
    error,
    helperText,
    type = 'text',
    id,
    className = '',
    ...props
}, ref) => {
    const inputId = id || `input-${label?.toLowerCase().replace(/\s/g, '-')}`;

    return (
        <div className="w-full">
            {label && (
                <label htmlFor={inputId} className="block text-sm font-medium text-slate-700 mb-1.5">
                    {label}
                </label>
            )}

            <input
                ref={ref}
                type={type}
                id={inputId}
                className={`
          input
          ${error ? 'input-error' : ''}
          ${className}
        `}
                aria-invalid={error ? 'true' : 'false'}
                aria-describedby={error || helperText ? `${inputId}-message` : undefined}
                {...props}
            />

            {(error || helperText) && (
                <p
                    id={`${inputId}-message`}
                    className={`mt-1.5 text-sm ${error ? 'text-coral-600' : 'text-slate-500'}`}
                >
                    {error || helperText}
                </p>
            )}
        </div>
    );
});

Input.displayName = 'Input';
