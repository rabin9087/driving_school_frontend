import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Layout } from '@/components/layout/Layout';
import { StepIndicator } from '@/components/salon-registration/StepIndicator';
import { BasicInfoStep } from '@/components/salon-registration/BasicInfoStep';
import { LocationStep } from '@/components/salon-registration/LocationStep';
import { OperatingHoursStep } from '@/components/salon-registration/OperatingHoursStep';
import { ReviewStep } from '@/components/salon-registration/ReviewStep';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { resetRegistration } from '@/store/slices/salonRegistrationSlice';

export default function RegisterSalon() {
  const dispatch = useAppDispatch();
  const { currentStep, formData } = useAppSelector((state) => state.salonRegistration);

  // Reset form when component unmounts
  useEffect(() => {
    return () => {
      dispatch(resetRegistration());
    };
  }, [dispatch]);

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return <BasicInfoStep key="step1" />;
      case 2:
        return <LocationStep key="step2" />;
      case 3:
        return <OperatingHoursStep key="step3" />;
      case 4:
        return <ReviewStep key="step4" />;
      default:
        return <BasicInfoStep key="step1" />;
    }
  };

  return (
    <Layout>
      <div className="min-h-screen py-24 px-4">
        <div className="container mx-auto max-w-2xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="text-center mb-8">
              <h1 className="font-display text-3xl md:text-4xl font-bold">
                Register Your Salon
              </h1>
              <p className="text-muted-foreground mt-2">
                Join GlamBook and reach new customers
              </p>
            </div>

            <StepIndicator />

            <div className="bg-card rounded-2xl shadow-medium p-6 md:p-8 border border-border">
              <AnimatePresence mode="wait">
                {renderStep()}
              </AnimatePresence>
            </div>

            {/* Redux State Debug (Development Only) */}
            {import.meta.env.DEV && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="mt-4 p-4 bg-muted/50 rounded-lg text-xs font-mono"
              >
                <p className="text-muted-foreground mb-2">Redux State:</p>
                <pre className="text-foreground overflow-auto max-h-40">
                  {JSON.stringify({ currentStep, formData }, null, 2)}
                </pre>
              </motion.div>
            )}
          </motion.div>
        </div>
      </div>
    </Layout>
  );
}
