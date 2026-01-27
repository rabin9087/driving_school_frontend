import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getSlots,
  generateSlots,
  updateSlot,
  deleteSlot,
  type GenerateSlotsData,
  type UpdateSlotData,
} from '@/lib/api/slots';
import { Salon } from '@/lib/api';

// Query keys
export const slotKeys = {
  all: ['slots'] as const,
  list: (salonId: string, date: string) => [...slotKeys.all, 'list', salonId, date] as const,
};

// Get slots for a date
export function useSlots(salonId: string, date: string) {
  return useQuery({
    queryKey: slotKeys.list(salonId, date),
    queryFn: () => getSlots(salonId, date),
    enabled: !!salonId && !!date,
  });
}

// Generate slots mutation
export function useGenerateSlots() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: GenerateSlotsData) => generateSlots(data),
    onSuccess: (_, variables) => {
      // Invalidate all slot queries for this salon
      queryClient.invalidateQueries({ 
        queryKey: ['slots', 'list', variables.salonId],
        exact: false,
      });
    },
  });
}

// Update slot mutation
export function useUpdateSlot() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: UpdateSlotData) => updateSlot(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: slotKeys.all });
    },
  });
}

// Delete slot mutation
export function useDeleteSlot() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ salonId, slotId }: { salonId: string; slotId: string }) =>
      deleteSlot(salonId, slotId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: slotKeys.all });
    },
  });
}

/**
 * Generates an array of time strings based on operating hours and duration.
 */
export function generateAvailableSlots(
  selectedDate: Date | undefined,
  operatingHours: Record<string, { open: string; close: string; closed: boolean }>,
  slotDuration: number = 30
): string[] {
  if (!selectedDate || !operatingHours) return [];

  const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
  const dayName = days[selectedDate.getDay()];
  
  const dayConfig = operatingHours[dayName];

  // Validation: Check if day exists and has open/close times
  if (!dayConfig || dayConfig.closed || !dayConfig.open || !dayConfig.close) {
    return [];
  }

  const slots: string[] = [];

  // Convert HH:mm to total minutes
  const [startH, startM] = dayConfig.open.split(':').map(Number);
  const [endH, endM] = dayConfig.close.split(':').map(Number);

  let currentMinutes = startH * 60 + startM;
  const closingMinutes = endH * 60 + endM;

  // Generate increments
  while (currentMinutes + slotDuration <= closingMinutes) {
    const h = Math.floor(currentMinutes / 60);
    const m = currentMinutes % 60;

    const timeString = `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
    slots.push(timeString);

    currentMinutes += slotDuration;
  }

  return slots;
}
