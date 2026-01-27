import { motion } from 'framer-motion';
import { Building2, FileText } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { updateFormData, nextStep, setError } from '@/store/slices/salonRegistrationSlice';

export function BasicInfoStep() {
  const dispatch = useAppDispatch();
  const { formData, error } = useAppSelector((state) => state.salonRegistration);

  const handleNext = () => {
    if (!formData.name.trim()) {
      dispatch(setError('Please enter your salon name'));
      return;
    }
    if (formData.name.length < 3) {
      dispatch(setError('Salon name must be at least 3 characters'));
      return;
    }
    dispatch(setError(null));
    dispatch(nextStep());
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-6"
    >
      <div className="text-center mb-8">
        <div className="w-16 h-16 rounded-full gradient-rose mx-auto mb-4 flex items-center justify-center">
          <Building2 className="h-8 w-8 text-primary-foreground" />
        </div>
        <h2 className="font-display text-2xl font-bold">Basic Information</h2>
        <p className="text-muted-foreground mt-2">
          Tell us about your salon
        </p>
      </div>

      <div className="space-y-4">
        <div>
          <label htmlFor="salonName" className="block text-sm font-medium mb-2">
            Salon Name *
          </label>
          <Input
            id="salonName"
            type="text"
            placeholder="Glamour Studio"
            value={formData.name}
            onChange={(e) => dispatch(updateFormData({ name: e.target.value }))}
            className="h-12"
          />
        </div>

        <div>
          <label htmlFor="description" className="block text-sm font-medium mb-2">
            Description
            <span className="text-muted-foreground ml-1">(Optional)</span>
          </label>
          <Textarea
            id="description"
            placeholder="Tell customers what makes your salon special..."
            value={formData.description}
            onChange={(e) => dispatch(updateFormData({ description: e.target.value }))}
            rows={4}
            className="resize-none"
          />
          <p className="text-xs text-muted-foreground mt-1">
            {formData.description.length}/500 characters
          </p>
        </div>
      </div>

      {error && (
        <p className="text-sm text-destructive">{error}</p>
      )}

      <Button onClick={handleNext} className="w-full h-12 gradient-rose">
        Continue to Location
      </Button>
    </motion.div>
  );
}
