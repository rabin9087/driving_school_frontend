import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  createBooking,
  cancelBooking,
  completeBooking,
  listBookings,
  getAvailableSlots,
  getSalonServices,
  getBookingById,
  getBookingByQrCode,
  type CreateBookingData,
  type CancelBookingData,
  type CompleteBookingData,
  type ListBookingsParams,
} from '@/lib/api/bookings';

// Query keys
export const bookingKeys = {
  all: ['bookings'] as const,
  lists: () => [...bookingKeys.all, 'list'] as const,
  list: (params: ListBookingsParams) => [...bookingKeys.lists(), params] as const,
  detail: (id: string) => [...bookingKeys.all, 'detail', id] as const,
  qr: (qrCode: string) => [...bookingKeys.all, 'qr', qrCode] as const,
  slots: (salonId: string, date: string) => [...bookingKeys.all, 'slots', salonId, date] as const,
  services: (salonId: string) => [...bookingKeys.all, 'services', salonId] as const,
};

// List bookings
export function useBookings(params: ListBookingsParams = {}) {
  return useQuery({
    queryKey: bookingKeys.list(params),
    queryFn: () => listBookings(params),
  });
}

// Get available slots
export function useAvailableSlots(salonId: string, date: string) {
  return useQuery({
    queryKey: bookingKeys.slots(salonId, date),
    queryFn: () => getAvailableSlots(salonId, date),
    enabled: !!salonId && !!date,
  });
}

// Get salon services
export function useSalonServices(salonId: string) {
  return useQuery({
    queryKey: bookingKeys.services(salonId),
    queryFn: () => getSalonServices(salonId),
    enabled: !!salonId,
  });
}

// Create booking mutation
export function useCreateBooking() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: CreateBookingData) => createBooking(data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: bookingKeys.lists() });
      queryClient.invalidateQueries({ queryKey: bookingKeys.slots(variables.salonId, variables.bookingDate) });
    },
  });
}

// Cancel booking mutation
export function useCancelBooking() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: CancelBookingData) => cancelBooking(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: bookingKeys.lists() });
    },
  });
}

// Complete booking mutation
export function useCompleteBooking() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: CompleteBookingData) => completeBooking(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: bookingKeys.lists() });
    },
  });
}

// Get single booking
export function useBooking(bookingId: string) {
  return useQuery({
    queryKey: bookingKeys.detail(bookingId),
    queryFn: () => getBookingById(bookingId),
    enabled: !!bookingId,
  });
}

// Get booking by QR code
export function useBookingByQr(qrCode: string) {
  return useQuery({
    queryKey: bookingKeys.qr(qrCode),
    queryFn: () => getBookingByQrCode(qrCode),
    enabled: !!qrCode,
  });
}
