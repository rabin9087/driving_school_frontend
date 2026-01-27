import { motion } from 'framer-motion';
import { MapPin, ArrowLeft } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { updateFormData, nextStep, prevStep, setError } from '@/store/slices/salonRegistrationSlice';

export function LocationStep() {
  const dispatch = useAppDispatch();
  const { formData, error } = useAppSelector((state) => state.salonRegistration);

  const validateEmail = (email: string) => {
    if (!email) return true; // Optional field
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const handleNext = () => {
    if (!formData.address.trim()) {
      dispatch(setError('Please enter your salon address'));
      return;
    }
    if (!formData.city.trim()) {
      dispatch(setError('Please enter your city'));
      return;
    }
    if (formData.email && !validateEmail(formData.email)) {
      dispatch(setError('Please enter a valid email address'));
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
          <MapPin className="h-8 w-8 text-primary-foreground" />
        </div>
        <h2 className="font-display text-2xl font-bold">Location & Contact</h2>
        <p className="text-muted-foreground mt-2">
          Where can customers find you?
        </p>
      </div>

      <div className="space-y-4">
        <div>
          <label htmlFor="address" className="block text-sm font-medium mb-2">
            Street Address *
          </label>
          <Input
            id="address"
            type="text"
            placeholder="123 Beauty Lane"
            value={formData.address}
            onChange={(e) => dispatch(updateFormData({ address: e.target.value }))}
            className="h-12"
          />
        </div>

        <div>
          <label htmlFor="city" className="block text-sm font-medium mb-2">
            City *
          </label>
          <Input
            id="city"
            type="text"
            placeholder="New York"
            value={formData.city}
            onChange={(e) => dispatch(updateFormData({ city: e.target.value }))}
            className="h-12"
          />
        </div>

        <div>
          <label htmlFor="phone" className="block text-sm font-medium mb-2">
            Phone Number
            <span className="text-muted-foreground ml-1">(Optional)</span>
          </label>
          <Input
            id="phone"
            type="tel"
            placeholder="+1 (555) 000-0000"
            value={formData.phone}
            onChange={(e) => dispatch(updateFormData({ phone: e.target.value }))}
            className="h-12"
          />
        </div>

        <div>
          <label htmlFor="email" className="block text-sm font-medium mb-2">
            Business Email
            <span className="text-muted-foreground ml-1">(Optional)</span>
          </label>
          <Input
            id="email"
            type="email"
            placeholder="contact@yoursalon.com"
            value={formData.email}
            onChange={(e) => dispatch(updateFormData({ email: e.target.value }))}
            className="h-12"
          />
        </div>
      </div>

      {error && (
        <p className="text-sm text-destructive">{error}</p>
      )}

      <div className="flex gap-3">
        <Button 
          variant="outline" 
          onClick={() => dispatch(prevStep())} 
          className="flex-1 h-12 gap-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </Button>
        <Button onClick={handleNext} className="flex-1 h-12 gradient-rose">
          Continue to Hours
        </Button>
      </div>
    </motion.div>
  );
}
