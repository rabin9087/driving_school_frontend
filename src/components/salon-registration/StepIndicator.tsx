import { motion } from 'framer-motion';
import { Check } from 'lucide-react';
import { useAppSelector } from '@/store/hooks';
import { cn } from '@/lib/utils';

const steps = [
  { number: 1, title: 'Basic Info' },
  { number: 2, title: 'Location' },
  { number: 3, title: 'Hours' },
  { number: 4, title: 'Review' },
];

export function StepIndicator() {
  const { currentStep } = useAppSelector((state) => state.salonRegistration);

  return (
    <div className="flex items-center justify-center mb-8">
      {steps.map((step, index) => (
        <div key={step.number} className="flex items-center">
          <div className="flex flex-col items-center">
            <motion.div
              initial={false}
              animate={{
                scale: currentStep === step.number ? 1.1 : 1,
                backgroundColor: 
                  currentStep > step.number 
                    ? 'hsl(var(--primary))' 
                    : currentStep === step.number 
                      ? 'hsl(var(--primary))' 
                      : 'hsl(var(--muted))',
              }}
              className={cn(
                'w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold transition-colors',
                currentStep >= step.number ? 'text-primary-foreground' : 'text-muted-foreground'
              )}
            >
              {currentStep > step.number ? (
                <Check className="h-5 w-5" />
              ) : (
                step.number
              )}
            </motion.div>
            <span className={cn(
              'text-xs mt-2 font-medium hidden sm:block',
              currentStep >= step.number ? 'text-foreground' : 'text-muted-foreground'
            )}>
              {step.title}
            </span>
          </div>
          
          {index < steps.length - 1 && (
            <div className={cn(
              'w-12 sm:w-20 h-1 mx-2 rounded transition-colors',
              currentStep > step.number ? 'bg-primary' : 'bg-muted'
            )} />
          )}
        </div>
      ))}
    </div>
  );
}
