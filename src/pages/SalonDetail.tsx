import { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { format } from 'date-fns';
import {
  MapPin,
  Clock,
  Phone,
  Mail,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Check,
  Calendar as CalendarIcon,
  Scissors,
  Timer,
  IndianRupee,
  DollarSignIcon
} from 'lucide-react';
import { Layout } from '@/components/layout/Layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Calendar } from '@/components/ui/calendar';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { useSalon, useSalonSlug } from '@/hooks/useSalons';
import { useSalonServices, useAvailableSlots, useCreateBooking } from '@/hooks/useBookings';
import { useAuth } from '@/lib/auth-context';
import { toast } from 'sonner';
import type { Service, Slot } from '@/lib/api/bookings';

type BookingStep = 'service' | 'date' | 'slot' | 'confirm';

// Helper to format time string to local time display
function formatTimeToLocal(timeStr: string): string {
  const [hours, minutes] = timeStr.split(':').map(Number);
  const date = new Date();
  date.setHours(hours, minutes, 0, 0);
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });
}

export default function SalonDetail() {
  const { salonId, slug } = useParams<{ salonId: string, slug: string }>();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();

  // Booking state
  const [step, setStep] = useState<BookingStep>('service');
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
  const [selectedSlot, setSelectedSlot] = useState<Slot | null>(null);
  const [notes, setNotes] = useState('');
  // Data fetching
  const { data: salon, isLoading: salonLoading, error: salonError } = salonId ? useSalon(salonId || '') : useSalonSlug(slug || '');

  const { data: services, isLoading: servicesLoading } = useSalonServices(salon?.id || '');
  const dateString = selectedDate ? format(selectedDate, 'yyyy-MM-dd') : '';
  const { data: slots, isLoading: slotsLoading } = useAvailableSlots(salon?.id || '', dateString);
  const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
  const operatingHours = salon?.operatingHours;

  const createBooking = useCreateBooking();

  // Filter available slots based on overall capacity
  const availableSlots = useMemo(() => {
    if (!slots) return [];
    return slots.filter(slot => slot.capacity - slot.bookedCount > 0);
  }, [slots]);

  const handleServiceSelect = (service: Service) => {
    setSelectedService(service);
    setSelectedSlot(null);
    setStep('date');
  };

  const handleDateSelect = (date: Date | undefined) => {
    setSelectedDate(date);
    setSelectedSlot(null);
    if (date) {
      setStep('slot');
    }
  };

  const handleSlotSelect = (slot: Slot) => {
    setSelectedSlot(slot);
    setStep('confirm');
  };

  const handleConfirmBooking = async () => {
    if (!isAuthenticated) {
      toast.error('Please login to book an appointment');
      navigate('/auth');
      return;
    }

    if (!salonId || !selectedService || !selectedDate || !selectedSlot) {
      toast.error('Please complete all booking details');
      return;
    }

    try {
      await createBooking.mutateAsync({
        salonId,
        serviceId: selectedService.id,
        slotId: selectedSlot.id,
        bookingDate: format(selectedDate, 'yyyy-MM-dd'),
        startTime: selectedSlot.startTime,
        notes: notes || undefined,
      });

      toast.success('Booking confirmed! Check your bookings page for the QR code.');
      navigate('/bookings');
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to create booking');
    }
  };

  const goBack = () => {
    if (step === 'date') setStep('service');
    else if (step === 'slot') setStep('date');
    else if (step === 'confirm') setStep('slot');
  };

  if (salonLoading) {
    return (
      <Layout>
        <div className="min-h-screen flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </Layout>
    );
  }

  if (salonError || !salon) {
    return (
      <Layout>
        <div className="min-h-screen flex flex-col items-center justify-center gap-4 px-4">
          <p className="text-destructive">Salon not found</p>
          <Button variant="outline" onClick={() => navigate('/salons')}>
            Back to Salons
          </Button>
        </div>
      </Layout>
    );
  }

  const stepIndex = ['service', 'date', 'slot', 'confirm'].indexOf(step);

  return (
    <Layout>
      <div className="min-h-screen py-20 md:py-24 px-4">
        <div className="container mx-auto max-w-6xl">
          <Button
            variant="ghost"
            className="mb-4 md:mb-6"
            onClick={() => navigate(-1)}
          >
            <ChevronLeft className="h-4 w-4 mr-2" />
            Back
          </Button>

          <div className="grid lg:grid-cols-3 gap-6 lg:gap-8">
            <div className={cn(
              "lg:col-span-1",
              step !== 'service' && "hidden lg:block"
            )}>
              <Card className="lg:sticky lg:top-24">
                <div className="aspect-video bg-muted">
                  {salon.imageUrl ? (
                    <img
                      src={salon.imageUrl}
                      alt={salon.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/20 to-primary/5">
                      <span className="text-4xl md:text-6xl font-display font-bold text-primary/40">
                        {salon.name.charAt(0)}
                      </span>
                    </div>
                  )}
                </div>
                <CardContent className="p-4 md:p-6">
                  <h1 className="font-display text-xl md:text-2xl font-bold mb-2">{salon.name}</h1>
                  {salon.description && (
                    <p className="text-muted-foreground text-sm mb-4 line-clamp-3">{salon.description}</p>
                  )}
                  <div className="space-y-2 md:space-y-3 text-sm">
                    <div className="flex items-start gap-2">
                      <MapPin className="h-4 w-4 mt-0.5 text-muted-foreground shrink-0" />
                      <span className="line-clamp-2">{salon.address}, {salon.city}</span>
                    </div>
                    {salon.phone && (
                      <div className="flex items-center gap-2">
                        <Phone className="h-4 w-4 text-muted-foreground shrink-0" />
                        <a href={`tel:${salon.phone}`} className="text-primary">{salon.phone}</a>
                      </div>
                    )}
                    {salon.email && (
                      <div className="flex items-center gap-2">
                        <Mail className="h-4 w-4 text-muted-foreground shrink-0" />
                        <a href={`mailto:${salon.email}`} className="text-primary truncate">{salon.email}</a>
                      </div>
                    )}
                  </div>
                  <div className="mt-4 md:mt-6">
                    <details className="group">
                      <summary className="font-semibold mb-2 flex items-center gap-2 cursor-pointer list-none">
                        <Clock className="h-4 w-4" />
                        Operating Hours
                        <ChevronRight className="h-4 w-4 ml-auto transition-transform group-open:rotate-90" />
                      </summary>
                      <div className="space-y-1 text-sm mt-2">
                        {['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'].map(day => {
                          const hours = salon.operatingHours?.[day];
                          return (
                            <div key={day} className="flex justify-between">
                              <span className="capitalize text-muted-foreground">{day.substring(0, 3)}</span>
                              <span>
                                {hours?.closed ? 'Closed' : `${hours?.open} - ${hours?.close}`}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </details>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="lg:col-span-2">
              <Card>
                <CardHeader className="p-4 md:p-6">
                  <CardTitle className="flex items-center justify-between text-lg md:text-xl">
                    <span>Book an Appointment</span>
                    {step !== 'service' && (
                      <Button variant="ghost" size="sm" onClick={goBack}>
                        <ChevronLeft className="h-4 w-4 mr-1" />
                        Back
                      </Button>
                    )}
                  </CardTitle>
                  <div className="flex items-center gap-2 mt-4">
                    {['Service', 'Date', 'Time', 'Confirm'].map((label, index) => (
                      <div key={label} className="flex items-center shrink-0">
                        <div
                          className={cn(
                            'flex items-center justify-center w-7 h-7 md:w-8 md:h-8 rounded-full text-xs md:text-sm font-medium transition-colors',
                            index <= stepIndex
                              ? 'bg-primary text-primary-foreground'
                              : 'bg-muted text-muted-foreground'
                          )}
                        >
                          {index < stepIndex ? (
                            <Check className="h-3.5 w-3.5 md:h-4 md:w-4" />
                          ) : (
                            index + 1
                          )}
                        </div>
                        <span className={cn(
                          'ml-1.5 md:ml-2 text-xs md:text-sm',
                          index <= stepIndex ? 'text-foreground' : 'text-muted-foreground'
                        )}>
                          {label}
                        </span>
                        {index < 3 && (
                          <ChevronRight className="h-3.5 w-3.5 md:h-4 md:w-4 mx-1.5 md:mx-2 text-muted-foreground" />
                        )}
                      </div>
                    ))}
                  </div>
                </CardHeader>

                <CardContent className="p-4 md:p-6 pt-0 md:pt-0">
                  <AnimatePresence mode="wait">
                    {step === 'service' && (
                      <motion.div
                        key="service"
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        className="space-y-4"
                      >
                        <h3 className="font-semibold text-lg mb-4">Select a Service</h3>
                        {servicesLoading ? (
                          <div className="flex justify-center py-8">
                            <Loader2 className="h-6 w-6 animate-spin text-primary" />
                          </div>
                        ) : services && services.length > 0 ? (
                          <div className="grid gap-3">
                            {services.filter(s => s.isActive).map((service) => (
                              <Card
                                key={service.id}
                                className={cn(
                                  'cursor-pointer transition-all hover:shadow-md',
                                  selectedService?.id === service.id && 'ring-2 ring-primary'
                                )}
                                onClick={() => handleServiceSelect(service)}
                              >
                                <CardContent className="p-3 md:p-4">
                                  <div className="flex items-start justify-between gap-3">
                                    <div className="flex-1 min-w-0">
                                      <h4 className="font-semibold flex items-center gap-2 text-sm md:text-base">
                                        <Scissors className="h-4 w-4 text-primary shrink-0" />
                                        <span className="truncate">{service.name}</span>
                                      </h4>
                                      {service.description && (
                                        <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                                          {service.description}
                                        </p>
                                      )}
                                      <div className="flex items-center gap-3 md:gap-4 mt-2 md:mt-3 text-sm flex-wrap">
                                        <span className="flex items-center gap-1 text-muted-foreground">
                                          <Timer className="h-3.5 w-3.5" />
                                          {service.durationMinutes} min
                                        </span>
                                        <span className="flex items-center gap-1 font-semibold text-primary">
                                          <DollarSignIcon className="h-3.5 w-3.5" />
                                          {service.price}
                                        </span>
                                      </div>
                                    </div>
                                    {selectedService?.id === service.id && (
                                      <Check className="h-5 w-5 text-primary shrink-0" />
                                    )}
                                  </div>
                                </CardContent>
                              </Card>
                            ))}
                          </div>
                        ) : (
                          <div className="text-center py-8 text-muted-foreground">
                            No services available at this salon yet.
                          </div>
                        )}
                      </motion.div>
                    )}

                    {step === 'date' && (
                      <motion.div
                        key="date"
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        className="space-y-4"
                      >
                        <h3 className="font-semibold text-lg mb-4">Select a Date</h3>
                        <div className="flex justify-center">
                          <Calendar
                            mode="single"
                            selected={selectedDate}
                            onSelect={handleDateSelect}
                            disabled={(date) => date < new Date(new Date().setHours(0, 0, 0, 0))}
                            className="rounded-md border pointer-events-auto"
                          />
                        </div>
                        {selectedService && (
                          <div className="mt-4 p-3 md:p-4 bg-muted/50 rounded-lg">
                            <p className="text-sm text-muted-foreground">Selected service:</p>
                            <p className="font-semibold">{selectedService.name}</p>
                          </div>
                        )}
                      </motion.div>
                    )}

                    {step === 'slot' && (
                      <motion.div
                        key="slot"
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        className="space-y-4"
                      >
                        <h3 className="font-semibold text-base md:text-lg mb-4">
                          Select a Time for {selectedDate && format(selectedDate, 'EEE, MMM d')}
                        </h3>

                        {slotsLoading ? (
                          <div className="flex justify-center py-8">
                            <Loader2 className="h-6 w-6 animate-spin text-primary" />
                          </div>
                        ) : availableSlots.length > 0 ? (
                          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2 md:gap-3">
                            {availableSlots.map((slot) => {
                              const remaining = slot.capacity - slot.bookedCount;

                              // Check if slot is in the past
                              const slotDateTime = new Date(`${dateString}T${slot.startTime}`);
                              const isPast = slotDateTime < new Date();

                              return (
                                <Button
                                  key={slot.id}
                                  variant={selectedSlot?.id === slot.id ? 'default' : 'outline'}
                                  className={cn(
                                    "flex flex-col h-auto py-2 md:py-3 px-2",
                                    isPast && "opacity-30 grayscale cursor-not-allowed"
                                  )}
                                  onClick={() => handleSlotSelect(slot)}
                                  disabled={isPast}
                                >
                                  <span className="font-semibold text-xs md:text-sm">
                                    {formatTimeToLocal(slot.startTime)}
                                  </span>
                                  <span className="text-[10px] md:text-xs opacity-70">
                                    {isPast ? 'Closed' : `${remaining} left`}
                                  </span>
                                </Button>
                              );
                            })}
                          </div>
                        ) : (
                          <div className="text-center py-8 text-muted-foreground">
                            No available slots for this date. Please select another date.
                          </div>
                        )}
                      </motion.div>
                    )}

                    {step === 'confirm' && (
                      <motion.div
                        key="confirm"
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        className="space-y-4 md:space-y-6"
                      >
                        <h3 className="font-semibold text-lg mb-4">Confirm Your Booking</h3>
                        <div className="space-y-4">
                          <div className="p-3 md:p-4 bg-muted/50 rounded-lg space-y-2 md:space-y-3 text-sm md:text-base">
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">Salon</span>
                              <span className="font-medium text-right">{salon.name}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">Service</span>
                              <span className="font-medium text-right">{selectedService?.name}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">Duration</span>
                              <span className="font-medium">{selectedService?.durationMinutes} min</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">Date</span>
                              <span className="font-medium text-right">
                                {selectedDate && format(selectedDate, 'EEE, MMM d, yyyy')}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">Time</span>
                              <span className="font-medium">
                                {selectedSlot && formatTimeToLocal(selectedSlot.startTime)}
                              </span>
                            </div>
                            <div className="border-t pt-3 flex justify-between">
                              <span className="text-muted-foreground">Price</span>
                              <span className="font-bold text-lg text-primary">
                                ${selectedService?.price}
                              </span>
                            </div>
                          </div>
                          <div>
                            <label className="block text-sm font-medium mb-2">
                              Special Notes (optional)
                            </label>
                            <Textarea
                              placeholder="Any special requests or notes..."
                              value={notes}
                              onChange={(e) => setNotes(e.target.value)}
                              rows={3}
                              className="text-base"
                            />
                          </div>
                          {!isAuthenticated && (
                            <div className="p-3 md:p-4 bg-amber-500/10 border border-amber-500/20 rounded-lg">
                              <p className="text-sm text-amber-600 dark:text-amber-400">
                                Please login to complete your booking
                              </p>
                            </div>
                          )}
                          <Button
                            className="w-full h-11 md:h-12 text-base md:text-lg"
                            onClick={handleConfirmBooking}
                            disabled={createBooking.isPending}
                          >
                            {createBooking.isPending ? (
                              <>
                                <Loader2 className="h-5 w-5 animate-spin mr-2" />
                                Confirming...
                              </>
                            ) : isAuthenticated ? (
                              'Confirm Booking'
                            ) : (
                              'Login to Book'
                            )}
                          </Button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}