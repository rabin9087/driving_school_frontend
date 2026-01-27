import apiClient from './client';

export interface Booking {
  id: string;
  userId: string;
  salonId: string;
  serviceId: string;
  slotId: string;
  bookingDate: string;
  startTime: string;
  endTime: string;
  status: 'booked' | 'completed' | 'cancelled' | 'no_show';
  qrCode?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  // Joined data
  salon?: { id: string; name: string };
  service?: { id: string; name: string; price: number; showPrice?: boolean };
  user?: { id: string; fullName: string; phone: string };
}

export interface Slot {
  id: string;
  salonId: string;
  date: string;
  startTime: string;
  endTime: string;
  capacity: number;
  bookedCount: number;
}

export interface Service {
  id: string;
  salonId: string;
  name: string;
  description?: string;
  price: number;
  durationMinutes: number;
  showPrice: boolean;
  isActive: boolean;
}

export interface CreateBookingData {
  salonId: string;
  serviceId: string;
  slotId: string;
  bookingDate: string;
  startTime: string;
  notes?: string;
}

export interface CancelBookingData {
  bookingId: string;
  reason?: string;
}

export interface CompleteBookingData {
  bookingId: string;
  qrCode?: string;
  markNoShow?: boolean;
}

export interface ListBookingsParams {
  salonId?: string;
  status?: 'booked' | 'completed' | 'cancelled' | 'no_show' | 'all';
  date?: string;
  dateFrom?: string;
  dateTo?: string;
  page?: number;
  limit?: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Create a new booking
export async function createBooking(data: CreateBookingData): Promise<Booking> {
  const response = await apiClient.post<{ success: boolean; booking: Booking }>('/bookings', data);
  return response.data.booking;
}

// Cancel a booking
export async function cancelBooking(data: CancelBookingData): Promise<Booking> {
  const { bookingId, ...cancelData } = data;
  const response = await apiClient.post<{ success: boolean; booking: Booking }>(`/bookings/${bookingId}/cancel`, cancelData);
  return response.data.booking;
}

// Complete a booking (salon staff only)
export async function completeBooking(data: CompleteBookingData): Promise<Booking> {
  const { bookingId, ...completeData } = data;
  const response = await apiClient.post<{ success: boolean; booking: Booking }>(`/bookings/${bookingId}/complete`, completeData);
  return response.data.booking;
}

// List bookings with filters and pagination
export async function listBookings(params: ListBookingsParams = {}): Promise<PaginatedResponse<Booking>> {
  const response = await apiClient.get<PaginatedResponse<Booking>>('/bookings', { params });
  return response.data;
}

// Get available slots for a salon on a specific date
export async function getAvailableSlots(salonId: string, date: string): Promise<Slot[]> {
  const response = await apiClient.get<{ slots: Slot[] }>(`/salons/${salonId}/slots`, {
    params: { date },
  });
  return response.data.slots;
}

// Get services for a salon
export async function getSalonServices(salonId: string): Promise<Service[]> {
  const response = await apiClient.get<{ services: Service[] }>(`/salons/${salonId}/services`);
  return response.data.services;
}

// Get booking by ID
export async function getBookingById(bookingId: string): Promise<Booking | null> {
  try {
    const response = await apiClient.get<{ booking: Booking }>(`/bookings/${bookingId}`);
    return response.data.booking;
  } catch {
    return null;
  }
}

// Get booking by QR code (for staff scanning)
export async function getBookingByQrCode(qrCode: string): Promise<Booking | null> {
  try {
    const response = await apiClient.get<{ booking: Booking }>(`/bookings/qr/${qrCode}`);
    return response.data.booking;
  } catch {
    return null;
  }
}
