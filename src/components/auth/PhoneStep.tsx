import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Phone, ArrowRight, Loader2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { setPhone, setCountryCode, setStep, setLoading, setError } from '@/store/slices/authSlice';
import { sendOtp } from '@/lib/api/auth';
import { CountryCodeSelect, countryCodes } from './CountryCodeSelect';

interface PhoneStepProps {
  onOtpSent: (token: string) => void;
}

// Countries that use trunk prefix '0' which should be removed when formatting
const COUNTRIES_WITH_TRUNK_PREFIX = ['AU', 'GB', 'DE', 'FR', 'IT', 'NL', 'BE', 'AT', 'CH', 'NZ', 'IE', 'ZA', 'IN', 'PK', 'BD', 'MY', 'SG', 'ID', 'PH', 'TH', 'VN', 'JP', 'KR', 'TW', 'HK'];

const formatPhoneForOTP = (phoneNumber: string, countryCode: string): string => {
  let digits = phoneNumber.replace(/\D/g, '');
  
  // Remove leading zero for countries that use trunk prefix
  if (COUNTRIES_WITH_TRUNK_PREFIX.includes(countryCode) && digits.startsWith('0')) {
    digits = digits.substring(1);
  }
  
  const country = countryCodes.find(c => c.code === countryCode);
  return `${country?.dial || '+1'}${digits}`;
};

export function PhoneStep({ onOtpSent }: PhoneStepProps) {
  const dispatch = useAppDispatch();
  const { phone, countryCode, isLoading, error, mode } = useAppSelector((state) => state.auth);
  const [localPhone, setLocalPhone] = useState(phone);

  // Load saved country code from localStorage on mount
  useEffect(() => {
    const savedCountryCode = localStorage.getItem('preferredCountryCode');
    if (savedCountryCode && countryCodes.some(c => c.code === savedCountryCode)) {
      dispatch(setCountryCode(savedCountryCode));
    }
  }, [dispatch]);

  const handleCountryCodeChange = (code: string) => {
    dispatch(setCountryCode(code));
    localStorage.setItem('preferredCountryCode', code);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!localPhone || localPhone.length < 6) {
      dispatch(setError('Please enter a valid phone number'));
      return;
    }

    const fullPhone = formatPhoneForOTP(localPhone, countryCode);
    
    dispatch(setLoading(true));
    dispatch(setError(null));
    dispatch(setPhone(fullPhone)); // Store the formatted phone number

    try {
      const response = await sendOtp({ phone: fullPhone });

      if (!response.success) {
        throw new Error(response.message || 'Failed to send OTP');
      }

      onOtpSent(response.token);
      dispatch(setStep('otp'));
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to send OTP';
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
          <Phone className="h-8 w-8 text-primary-foreground" />
        </div>
        <h2 className="font-display text-2xl font-bold">
          {mode === 'signup' ? 'Create Account' : 'Welcome Back'}
        </h2>
        <p className="text-muted-foreground mt-2">
          Enter your phone number to {mode === 'signup' ? 'get started' : 'continue'}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="phone" className="block text-sm font-medium mb-2">
            Phone Number
          </label>
          <div className="flex gap-2">
            <CountryCodeSelect
              value={countryCode}
              onChange={handleCountryCodeChange}
              disabled={isLoading}
            />
            <Input
              id="phone"
              type="tel"
              placeholder="555 000 0000"
              value={localPhone}
              onChange={(e) => setLocalPhone(e.target.value)}
              className="h-12 flex-1"
              disabled={isLoading}
            />
          </div>
        </div>

        {error && (
          <p className="text-sm text-destructive">{error}</p>
        )}

        <Button
          type="submit"
          className="w-full h-12 gradient-rose gap-2"
          disabled={isLoading}
        >
          {isLoading ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" />
              Sending OTP...
            </>
          ) : (
            <>
              Continue
              <ArrowRight className="h-5 w-5" />
            </>
          )}
        </Button>
      </form>
    </motion.div>
  );
}
