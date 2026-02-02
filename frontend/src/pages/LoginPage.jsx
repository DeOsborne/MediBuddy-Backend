import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Button, Input } from '../components/ui';

/**
 * Login Page
 * 
 * Phone number OTP authentication.
 */
function LoginPage() {
    const navigate = useNavigate();
    const { requestOtp, verifyOtp, isAuthenticated } = useAuth();

    const [step, setStep] = useState('phone'); // 'phone' | 'otp'
    const [phone, setPhone] = useState('');
    const [otp, setOtp] = useState('');
    const [requestId, setRequestId] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    // Redirect if already authenticated
    if (isAuthenticated) {
        navigate('/', { replace: true });
        return null;
    }

    const handleRequestOtp = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const formattedPhone = phone.startsWith('+') ? phone : `+234${phone.replace(/^0/, '')}`;
            const result = await requestOtp(formattedPhone);
            setRequestId(result.requestId);
            setStep('otp');
        } catch (err) {
            setError(err.message || 'Failed to send OTP. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyOtp = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            await verifyOtp(requestId, otp);
            navigate('/', { replace: true });
        } catch (err) {
            setError(err.message || 'Invalid OTP. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleBack = () => {
        setStep('phone');
        setOtp('');
        setError('');
    };

    return (
        <div className="min-h-screen bg-gradient-mint flex flex-col">
            {/* Header */}
            <div className="pt-12 pb-8 px-8 text-center">
                <h1 className="text-4xl mb-2">💊</h1>
                <h2 className="text-display-md text-slate-900">MediBuddy</h2>
                <p className="text-body-md text-slate-600 mt-2">
                    {step === 'phone'
                        ? 'Enter your phone number to continue'
                        : 'Enter the verification code'}
                </p>
            </div>

            {/* Form */}
            <div className="flex-1 px-8">
                {step === 'phone' ? (
                    <form onSubmit={handleRequestOtp} className="space-y-6">
                        <Input
                            label="Phone Number"
                            type="tel"
                            placeholder="08012345678"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            error={error}
                            autoComplete="tel"
                            required
                        />

                        <Button
                            type="submit"
                            fullWidth
                            loading={loading}
                            disabled={phone.length < 10}
                        >
                            Send Verification Code
                        </Button>
                    </form>
                ) : (
                    <form onSubmit={handleVerifyOtp} className="space-y-6">
                        <div>
                            <Input
                                label="Verification Code"
                                type="text"
                                inputMode="numeric"
                                pattern="[0-9]*"
                                maxLength={6}
                                placeholder="000000"
                                value={otp}
                                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                                error={error}
                                autoComplete="one-time-code"
                                required
                            />
                            <p className="mt-2 text-sm text-slate-500">
                                We sent a code to {phone}
                            </p>
                        </div>

                        <Button
                            type="submit"
                            fullWidth
                            loading={loading}
                            disabled={otp.length !== 6}
                        >
                            Verify
                        </Button>

                        <button
                            type="button"
                            onClick={handleBack}
                            className="w-full text-center text-mint-600 font-medium py-2"
                        >
                            Use a different number
                        </button>
                    </form>
                )}
            </div>

            {/* Footer */}
            <div className="px-8 pb-safe mb-8 text-center">
                <p className="text-caption text-slate-500">
                    By continuing, you agree to our{' '}
                    <a href="#" className="text-mint-600">Terms of Service</a>
                    {' '}and{' '}
                    <a href="#" className="text-mint-600">Privacy Policy</a>
                </p>
            </div>
        </div>
    );
}

export default LoginPage;
