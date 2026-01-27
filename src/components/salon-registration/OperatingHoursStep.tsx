import { motion } from 'framer-motion';
import { Clock, ArrowLeft } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { updateOperatingHours, nextStep, prevStep } from '@/store/slices/salonRegistrationSlice';

const days = [
  { key: 'monday', label: 'Monday' },
  { key: 'tuesday', label: 'Tuesday' },
  { key: 'wednesday', label: 'Wednesday' },
  { key: 'thursday', label: 'Thursday' },
  { key: 'friday', label: 'Friday' },
  { key: 'saturday', label: 'Saturday' },
  { key: 'sunday', label: 'Sunday' },
];

export function OperatingHoursStep() {
  const dispatch = useAppDispatch();
  const { formData } = useAppSelector((state) => state.salonRegistration);

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-6"
    >
      <div className="text-center mb-8">
        <div className="w-16 h-16 rounded-full gradient-rose mx-auto mb-4 flex items-center justify-center">
          <Clock className="h-8 w-8 text-primary-foreground" />
        </div>
        <h2 className="font-display text-2xl font-bold">Operating Hours</h2>
        <p className="text-muted-foreground mt-2">
          Set your weekly schedule
        </p>
      </div>

      <div className="space-y-3">
        {days.map(({ key, label }) => {
          const hours = formData.operatingHours[key];
          return (
            <div 
              key={key} 
              className="flex items-center gap-4 p-3 rounded-lg bg-muted/50"
            >
              <div className="w-24 font-medium text-sm">{label}</div>
              
              <div className="flex items-center gap-2">
                <Switch
                  checked={!hours.closed}
                  onCheckedChange={(checked) => 
                    dispatch(updateOperatingHours({ day: key, data: { closed: !checked } }))
                  }
                />
                <span className="text-xs text-muted-foreground w-12">
                  {hours.closed ? 'Closed' : 'Open'}
                </span>
              </div>

              {!hours.closed && (
                <div className="flex items-center gap-2 flex-1">
                  <Input
                    type="time"
                    value={hours.open}
                    onChange={(e) => 
                      dispatch(updateOperatingHours({ day: key, data: { open: e.target.value } }))
                    }
                    className="w-28 h-9 text-sm"
                  />
                  <span className="text-muted-foreground">to</span>
                  <Input
                    type="time"
                    value={hours.close}
                    onChange={(e) => 
                      dispatch(updateOperatingHours({ day: key, data: { close: e.target.value } }))
                    }
                    className="w-28 h-9 text-sm"
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="flex gap-3">
        <Button 
          variant="outline" 
          onClick={() => dispatch(prevStep())} 
          className="flex-1 h-12 gap-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </Button>
        <Button onClick={() => dispatch(nextStep())} className="flex-1 h-12 gradient-rose">
          Review & Submit
        </Button>
      </div>
    </motion.div>
  );
}
