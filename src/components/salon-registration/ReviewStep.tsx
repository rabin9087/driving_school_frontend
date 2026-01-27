import { motion } from 'framer-motion';
import { CheckCircle, ArrowLeft, Loader2, Building2, MapPin, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { prevStep, setSubmitting, setError, setComplete } from '@/store/slices/salonRegistrationSlice';
import { createSalon } from '@/lib/api/salons';
import { useAuth } from '@/lib/auth-context';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

export function ReviewStep() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { formData, isSubmitting, error } = useAppSelector((state) => state.salonRegistration);

  const handleSubmit = async () => {
    if (!user) {
      toast.error('Please sign in to register your salon');
      navigate('/auth?mode=signup');
      return;
    }

    dispatch(setSubmitting(true));
    dispatch(setError(null));

    try {
      await createSalon({
        name: formData.name,
        description: formData.description || undefined,
        address: formData.address,
        city: formData.city,
        phone: formData.phone || undefined,
        email: formData.email || undefined,
        operatingHours: formData.operatingHours,
      });

      dispatch(setComplete(true));
      toast.success('Salon registered successfully!');
      navigate('/dashboard');
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to register salon';
      dispatch(setError(message));
      toast.error(message);
    } finally {
      dispatch(setSubmitting(false));
    }
  };

  const openDays = Object.entries(formData.operatingHours)
    .filter(([_, hours]) => !hours.closed)
    .map(([day, hours]) => ({
      day: day.charAt(0).toUpperCase() + day.slice(1),
      hours: `${hours.open} - ${hours.close}`,
    }));

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-6"
    >
      <div className="text-center mb-8">
        <div className="w-16 h-16 rounded-full gradient-rose mx-auto mb-4 flex items-center justify-center">
          <CheckCircle className="h-8 w-8 text-primary-foreground" />
        </div>
        <h2 className="font-display text-2xl font-bold">Review & Submit</h2>
        <p className="text-muted-foreground mt-2">
          Please review your information
        </p>
      </div>

      <div className="space-y-4">
        {/* Basic Info */}
        <div className="p-4 rounded-lg bg-muted/50 space-y-2">
          <div className="flex items-center gap-2 text-primary font-medium">
            <Building2 className="h-4 w-4" />
            Basic Information
          </div>
          <div>
            <p className="font-semibold">{formData.name}</p>
            {formData.description && (
              <p className="text-sm text-muted-foreground mt-1">{formData.description}</p>
            )}
          </div>
        </div>

        {/* Location */}
        <div className="p-4 rounded-lg bg-muted/50 space-y-2">
          <div className="flex items-center gap-2 text-primary font-medium">
            <MapPin className="h-4 w-4" />
            Location & Contact
          </div>
          <div className="text-sm space-y-1">
            <p>{formData.address}</p>
            <p>{formData.city}</p>
            {formData.phone && <p>{formData.phone}</p>}
            {formData.email && <p>{formData.email}</p>}
          </div>
        </div>

        {/* Hours */}
        <div className="p-4 rounded-lg bg-muted/50 space-y-2">
          <div className="flex items-center gap-2 text-primary font-medium">
            <Clock className="h-4 w-4" />
            Operating Hours
          </div>
          <div className="text-sm grid grid-cols-2 gap-1">
            {openDays.map(({ day, hours }) => (
              <div key={day} className="flex justify-between">
                <span className="text-muted-foreground">{day}:</span>
                <span>{hours}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {error && (
        <p className="text-sm text-destructive">{error}</p>
      )}

      <div className="p-4 rounded-lg bg-amber-500/10 border border-amber-500/20">
        <p className="text-sm text-amber-700 dark:text-amber-400">
          <strong>Note:</strong> Your salon will be reviewed by our team before it goes live. 
          You'll receive a notification once approved.
        </p>
      </div>

      <div className="flex gap-3">
        <Button 
          variant="outline" 
          onClick={() => dispatch(prevStep())} 
          className="flex-1 h-12 gap-2"
          disabled={isSubmitting}
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </Button>
        <Button 
          onClick={handleSubmit} 
          className="flex-1 h-12 gradient-rose"
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin mr-2" />
              Submitting...
            </>
          ) : (
            'Submit Registration'
          )}
        </Button>
      </div>
    </motion.div>
  );
}
