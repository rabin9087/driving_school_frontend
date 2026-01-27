import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Shield, ArrowRight, Loader2, RotateCcw } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { setStep, setLoading, setError } from '@/store/slices/authSlice';
import { verifyOtp } from '@/lib/api/auth';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/lib/auth-context';

interface OtpStepProps {
  token: string;
  onResend: () => void;
}

export function OtpStep({ token, onResend }: OtpStepProps) {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { refreshUser } = useAuth();
  const { phone, isLoading, error, mode } = useAppSelector((state) => state.auth);
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [fullName, setFullName] = useState('');
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  const handleChange = (index: number, value: string) => {
    if (value.length > 1) return;
    
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Auto-focus next input
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const otpCode = otp.join('');
    if (otpCode.length !== 6) {
      dispatch(setError('Please enter the complete 6-digit code'));
      return;
    }

    if (mode === 'signup' && !fullName.trim()) {
      dispatch(setError('Please enter your full name'));
      return;
    }

    dispatch(setLoading(true));
    dispatch(setError(null));

    try {
      const response = await verifyOtp({ 
        phone, 
        otp: otpCode, 
        token,
        mode,
        fullName: mode === 'signup' ? fullName : undefined,
      });

      if (!response.success) {
        throw new Error(response.message || 'Failed to verify OTP');
      }

      // Refresh user data in auth context
      await refreshUser();

      dispatch(setStep('complete'));
      navigate('/');
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to verify OTP';
      dispatch(setError(message));
    } finally {
      dispatch(setLoading(false));
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
    >
      <div className="text-center mb-8">
        <div className="w-16 h-16 rounded-full gradient-rose mx-auto mb-4 flex items-center justify-center">
          <Shield className="h-8 w-8 text-primary-foreground" />
        </div>
        <h2 className="font-display text-2xl font-bold">Verify Your Phone</h2>
        <p className="text-muted-foreground mt-2">
          We sent a 6-digit code to {phone}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {mode === 'signup' && (
          <div>
            <label htmlFor="fullName" className="block text-sm font-medium mb-2">
              Full Name
            </label>
            <Input
              id="fullName"
              type="text"
              placeholder="John Doe"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="h-12"
              disabled={isLoading}
            />
          </div>
        )}

        <div>
          <label className="block text-sm font-medium mb-2">
            Verification Code
          </label>
          <div className="flex gap-2 justify-center">
            {otp.map((digit, index) => (
              <Input
                key={index}
                ref={(el) => { inputRefs.current[index] = el; }}
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={1}
                value={digit}
                onChange={(e) => handleChange(index, e.target.value)}
                onKeyDown={(e) => handleKeyDown(index, e)}
                className="w-12 h-14 text-center text-xl font-bold"
                disabled={isLoading}
              />
            ))}
          </div>
        </div>

        {error && (
          <p className="text-sm text-destructive text-center">{error}</p>
        )}

        <Button
          type="submit"
          className="w-full h-12 gradient-rose gap-2"
          disabled={isLoading}
        >
          {isLoading ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" />
              Verifying...
            </>
          ) : (
            <>
              Verify & Continue
              <ArrowRight className="h-5 w-5" />
            </>
          )}
        </Button>

        <div className="text-center">
          <Button
            type="button"
            variant="ghost"
            onClick={onResend}
            disabled={isLoading}
            className="gap-2"
          >
            <RotateCcw className="h-4 w-4" />
            Resend Code
          </Button>
        </div>
      </form>
    </motion.div>
  );
}
