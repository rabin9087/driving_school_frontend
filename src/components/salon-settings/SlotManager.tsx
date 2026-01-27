import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { format, addDays, isBefore, parseISO, startOfToday } from 'date-fns';
import {
  Calendar,
  Clock,
  Loader2,
  Wand2,
  Trash2,
  Users,
  Settings,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useSlots, useGenerateSlots, useDeleteSlot } from '@/hooks/useSlots';
import { useSalon, useUpdateSalon } from '@/hooks/useSalons';
import { useServices } from '@/hooks/useServices';
import { toast } from 'sonner';
import type { Slot } from '@/lib/api/slots';

const generateSchema = z.object({
  startDate: z.string().min(1, 'Start date is required'),
  endDate: z.string().min(1, 'End date is required'),
  slotDurationMinutes: z.number().min(15).max(120),
});

type GenerateFormData = z.infer<typeof generateSchema>;

interface SlotManagerProps {
  salonId: string;
}

function formatTimeToLocal(timeStr: string): string {
  if (!timeStr) return "";
  const [hours, minutes] = timeStr.split(':').map(Number);
  const date = new Date();
  date.setHours(hours, minutes, 0, 0);
  return date.toLocaleTimeString([], {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  });
}

export function SlotManager({ salonId }: SlotManagerProps) {
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [showGenerateDialog, setShowGenerateDialog] = useState(false);
  const [deletingSlot, setDeletingSlot] = useState<Slot | null>(null);
  const [capacityInput, setCapacityInput] = useState<number>(4);
  const [durationMode, setDurationMode] = useState<'custom' | 'service'>('custom');
  const [selectedServiceId, setSelectedServiceId] = useState<string>('');

  const { data: salon, isLoading: salonLoading } = useSalon(salonId);
  const { data: services } = useServices(salonId);
  const { data: slots, isLoading } = useSlots(salonId, selectedDate);
  const generateMutation = useGenerateSlots();
  const deleteMutation = useDeleteSlot();
  const updateSalonMutation = useUpdateSalon();

  useEffect(() => {
    if (salon?.defaultSlotCapacity) {
      setCapacityInput(salon.defaultSlotCapacity);
    }
  }, [salon?.defaultSlotCapacity]);

  const form = useForm<GenerateFormData>({
    resolver: zodResolver(generateSchema),
    defaultValues: {
      startDate: format(new Date(), 'yyyy-MM-dd'),
      endDate: format(addDays(new Date(), 7), 'yyyy-MM-dd'),
      slotDurationMinutes: 30,
    },
  });

  const selectedService = services?.find(s => s.id === selectedServiceId);

  const handleGenerate = async (data: GenerateFormData) => {
    let duration = data.slotDurationMinutes;
    if (durationMode === 'service' && selectedService) {
      duration = selectedService.durationMinutes;
    }

    try {
      const result = await generateMutation.mutateAsync({
        salonId,
        startDate: data.startDate,
        endDate: data.endDate,
        slotDurationMinutes: duration,
        defaultCapacity: capacityInput,
      });
      toast.success(`Generated ${result.slotsCreated} slots (${duration} min each)!`);
      setShowGenerateDialog(false);
    } catch {
      toast.error('Failed to generate slots');
    }
  };

  const handleDelete = async () => {
    if (!deletingSlot) return;
    try {
      await deleteMutation.mutateAsync({ salonId, slotId: deletingSlot.id });
      toast.success('Slot deleted');
      setDeletingSlot(null);
    } catch {
      toast.error('Failed to delete slot');
    }
  };

  const handleCapacityUpdate = async () => {
    if (capacityInput < 1 || capacityInput > 50) {
      toast.error('Capacity must be between 1 and 50');
      return;
    }
    try {
      await updateSalonMutation.mutateAsync({
        salonId,
        defaultSlotCapacity: capacityInput,
      });
      toast.success('Default capacity updated');
    } catch {
      toast.error('Failed to update capacity');
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <Settings className="h-4 w-4" />
            Max Capacity Per Slot
          </CardTitle>
          <CardDescription className="text-sm">
            Number of staff working simultaneously (applies to all new slots)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <Users className="h-4 w-4 text-muted-foreground shrink-0" />
              <Input
                type="number"
                min={1}
                max={50}
                value={capacityInput}
                onChange={(e) => setCapacityInput(parseInt(e.target.value) || 1)}
                className="w-20"
              />
              <span className="text-sm text-muted-foreground">staff per slot</span>
            </div>
            <Button
              onClick={handleCapacityUpdate}
              size="sm"
              variant="outline"
              disabled={updateSalonMutation.isPending || salonLoading}
              className="w-full sm:w-auto"
            >
              {updateSalonMutation.isPending && <Loader2 className="h-3 w-3 mr-1 animate-spin" />}
              Save
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Calendar className="h-5 w-5" />
            Time Slots
          </CardTitle>
          <Button onClick={() => setShowGenerateDialog(true)} size="sm" className="gradient-rose w-full sm:w-auto">
            <Wand2 className="h-4 w-4 mr-1" />
            Auto Generate
          </Button>
        </CardHeader>

        <CardContent>
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 mb-4">
            <Input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full sm:w-auto"
            />
            <span className="text-sm text-muted-foreground">
              {slots?.length || 0} slots
            </span>
          </div>

          {isLoading && (
            <div className="flex justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
            </div>
          )}

          {!isLoading && (!slots || slots.length === 0) && (
            <div className="text-center py-8 text-muted-foreground">
              <Calendar className="h-12 w-12 mx-auto mb-2 opacity-50" />
              <p>No slots for this date</p>
              <Button
                variant="outline"
                size="sm"
                className="mt-2"
                onClick={() => setShowGenerateDialog(true)}
              >
                Generate Slots
              </Button>
            </div>
          )}

          {slots && slots.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2">
              {slots.map((slot) => {
                const available = slot.capacity - slot.bookedCount;
                const isFull = available <= 0;

                // --- Past Time Logic Start ---
                const slotDateTime = new Date(`${selectedDate}T${slot.startTime}`);
                const now = new Date();
                const isPast = slotDateTime < now;
                // --- Past Time Logic End ---

                return (
                  <div
                    key={slot.id}
                    className={`p-3 rounded-lg border text-center ${isPast
                        ? 'opacity-40 bg-muted cursor-not-allowed grayscale'
                        : isFull
                          ? 'bg-muted opacity-60'
                          : 'bg-card'
                      }`}
                  >
                    <div className="flex items-center justify-center gap-1 text-sm font-medium">
                      <Clock className="h-3.5 w-3.5" />
                      {formatTimeToLocal(slot.startTime)}
                    </div>
                    <div className="flex items-center justify-center gap-1 text-xs text-muted-foreground mt-1">
                      <Users className="h-3 w-3" />
                      {available}/{slot.capacity}
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="mt-1 h-6 text-xs w-full"
                      onClick={() => setDeletingSlot(slot)}
                      disabled={slot.bookedCount > 0 || isPast}
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={showGenerateDialog} onOpenChange={setShowGenerateDialog}>
        <DialogContent className="max-w-[95vw] sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Auto Generate Slots</DialogTitle>
            <DialogDescription>
              Generate time slots based on your operating hours
            </DialogDescription>
          </DialogHeader>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleGenerate)} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="startDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Start Date</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="endDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>End Date</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="space-y-3">
                <FormLabel>Slot Duration</FormLabel>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant={durationMode === 'custom' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setDurationMode('custom')}
                    className="flex-1"
                  >
                    Custom
                  </Button>
                  <Button
                    type="button"
                    variant={durationMode === 'service' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setDurationMode('service')}
                    className="flex-1"
                    disabled={!services || services.length === 0}
                  >
                    By Service
                  </Button>
                </div>
              </div>

              {durationMode === 'custom' ? (
                <FormField
                  control={form.control}
                  name="slotDurationMinutes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Duration (minutes)</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          min={15}
                          max={120}
                          {...field}
                          onChange={(e) => field.onChange(parseInt(e.target.value) || 30)}
                        />
                      </FormControl>
                      <FormDescription className="text-xs">
                        Duration of each time slot (15-120 min)
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              ) : (
                <div className="space-y-2">
                  <FormLabel>Select Service</FormLabel>
                  <Select value={selectedServiceId} onValueChange={setSelectedServiceId}>
                    <SelectTrigger>
                      <SelectValue placeholder="Choose a service..." />
                    </SelectTrigger>
                    <SelectContent>
                      {services?.filter(s => s.isActive).map((service) => (
                        <SelectItem key={service.id} value={service.id}>
                          {service.name} ({service.durationMinutes} min)
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {selectedService && (
                    <p className="text-xs text-muted-foreground">
                      Slots will be {selectedService.durationMinutes} minutes each
                    </p>
                  )}
                </div>
              )}

              <div className="p-3 bg-muted/50 rounded-lg">
                <p className="text-sm text-muted-foreground">
                  <strong>Capacity:</strong> {capacityInput} per slot (set above)
                </p>
                {durationMode === 'service' && selectedService && (
                  <p className="text-sm text-muted-foreground mt-1">
                    <strong>Duration:</strong> {selectedService.durationMinutes} min ({selectedService.name})
                  </p>
                )}
              </div>

              <DialogFooter className="flex-col gap-2 sm:flex-row">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowGenerateDialog(false)}
                  className="w-full sm:w-auto"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="gradient-rose w-full sm:w-auto"
                  disabled={generateMutation.isPending || (durationMode === 'service' && !selectedServiceId)}
                >
                  {generateMutation.isPending && (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  )}
                  <Wand2 className="h-4 w-4 mr-2" />
                  Generate
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deletingSlot} onOpenChange={() => setDeletingSlot(null)}>
        <AlertDialogContent className="max-w-[95vw] sm:max-w-md">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Slot?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the slot at {deletingSlot && formatTimeToLocal(deletingSlot.startTime)}.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-col gap-2 sm:flex-row">
            <AlertDialogCancel className="w-full sm:w-auto">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive hover:bg-destructive/90 w-full sm:w-auto"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}