import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Layout } from '@/components/layout/Layout';
import { PhoneStep } from '@/components/auth/PhoneStep';
import { OtpStep } from '@/components/auth/OtpStep';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { setMode, setStep, resetAuth } from '@/store/slices/authSlice';
import { Button } from '@/components/ui/button';

export default function Auth() {
  const [searchParams] = useSearchParams();
  const dispatch = useAppDispatch();
  const { step, mode } = useAppSelector((state) => state.auth);
  const [otpToken, setOtpToken] = useState('');

  // Set mode from URL on first load
  useState(() => {
    const urlMode = searchParams.get('mode');
    if (urlMode === 'signup') {
      dispatch(setMode('signup'));
    }
  });

  const handleResendOtp = () => {
    dispatch(setStep('phone'));
  };

  const toggleMode = () => {
    dispatch(resetAuth());
    dispatch(setMode(mode === 'login' ? 'signup' : 'login'));
  };

  return (
    <Layout>
      <div className="min-h-screen flex items-center justify-center py-24 px-4">
        <div className="w-full max-w-md">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-card rounded-2xl shadow-medium p-8 border border-border"
          >
            <AnimatePresence mode="wait">
              {step === 'phone' && (
                <PhoneStep 
                  key="phone"
                  onOtpSent={(token) => setOtpToken(token)} 
                />
              )}
              {step === 'otp' && (
                <OtpStep 
                  key="otp"
                  token={otpToken} 
                  onResend={handleResendOtp}
                />
              )}
            </AnimatePresence>

            <div className="mt-6 pt-6 border-t border-border text-center">
              <p className="text-sm text-muted-foreground">
                {mode === 'login' ? "Don't have an account?" : 'Already have an account?'}
              </p>
              <Button
                variant="link"
                onClick={toggleMode}
                className="text-primary"
              >
                {mode === 'login' ? 'Create Account' : 'Sign In'}
              </Button>
            </div>
          </motion.div>

          {/* Redux State Debug (Development Only) */}
          {import.meta.env.DEV && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="mt-4 p-4 bg-muted/50 rounded-lg text-xs font-mono"
            >
              <p className="text-muted-foreground mb-2">Redux State:</p>
              <pre className="text-foreground overflow-auto">
                {JSON.stringify({ step, mode }, null, 2)}
              </pre>
            </motion.div>
          )}
        </div>
      </div>
    </Layout>
  );
}
