/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,jsx}"
    ],
    theme: {
        extend: {
            // MediBuddy Design Tokens per SKILL.md
            colors: {
                mint: {
                    50: '#ECFDF5',
                    100: '#D1FAE5',
                    200: '#A7F3D0',
                    300: '#6EE7B7',
                    400: '#34D399',
                    500: '#10B981',
                    600: '#059669',
                    700: '#047857',
                    800: '#065F46',
                    900: '#064E3B'
                },
                coral: {
                    50: '#FFF1F2',
                    100: '#FFE4E6',
                    200: '#FECDD3',
                    300: '#FDA4AF',
                    400: '#FB7185',
                    500: '#F43F5E',
                    600: '#E11D48',
                    700: '#BE123C',
                    800: '#9F1239',
                    900: '#881337'
                },
                // Neutral palette
                slate: {
                    50: '#F8FAFC',
                    100: '#F1F5F9',
                    200: '#E2E8F0',
                    300: '#CBD5E1',
                    400: '#94A3B8',
                    500: '#64748B',
                    600: '#475569',
                    700: '#334155',
                    800: '#1E293B',
                    900: '#0F172A'
                }
            },
            fontFamily: {
                display: ['Outfit', 'system-ui', 'sans-serif'],
                body: ['Inter', 'system-ui', 'sans-serif']
            },
            fontSize: {
                'display-lg': ['2rem', { lineHeight: '2.5rem', fontWeight: '700' }],
                'display-md': ['1.5rem', { lineHeight: '2rem', fontWeight: '600' }],
                'body-lg': ['1.125rem', { lineHeight: '1.75rem' }],
                'body-md': ['1rem', { lineHeight: '1.5rem' }],
                'body-sm': ['0.875rem', { lineHeight: '1.25rem' }],
                'caption': ['0.75rem', { lineHeight: '1rem' }]
            },
            borderRadius: {
                'card': '24px',
                'button': '16px',
                'input': '12px',
                'chip': '9999px'
            },
            spacing: {
                'safe-top': 'env(safe-area-inset-top)',
                'safe-bottom': 'env(safe-area-inset-bottom)',
                'safe-left': 'env(safe-area-inset-left)',
                'safe-right': 'env(safe-area-inset-right)'
            },
            boxShadow: {
                'card': '0 4px 20px rgba(0, 0, 0, 0.08)',
                'button': '0 4px 14px rgba(16, 185, 129, 0.25)',
                'fab': '0 6px 24px rgba(16, 185, 129, 0.35)'
            },
            backgroundImage: {
                'gradient-mint': 'linear-gradient(135deg, #ECFDF5 0%, #D1FAE5 50%, #A7F3D0 100%)',
                'gradient-hero': 'linear-gradient(180deg, #ECFDF5 0%, #FFFFFF 100%)'
            },
            animation: {
                'fade-in': 'fadeIn 0.2s ease-in-out',
                'slide-up': 'slideUp 0.3s ease-out',
                'slide-down': 'slideDown 0.3s ease-out',
                'pulse-gentle': 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite'
            },
            keyframes: {
                fadeIn: {
                    '0%': { opacity: '0' },
                    '100%': { opacity: '1' }
                },
                slideUp: {
                    '0%': { opacity: '0', transform: 'translateY(10px)' },
                    '100%': { opacity: '1', transform: 'translateY(0)' }
                },
                slideDown: {
                    '0%': { opacity: '0', transform: 'translateY(-10px)' },
                    '100%': { opacity: '1', transform: 'translateY(0)' }
                }
            },
            // Touch target sizes
            minHeight: {
                'touch': '44px'
            },
            minWidth: {
                'touch': '44px'
            }
        }
    },
    plugins: []
};
