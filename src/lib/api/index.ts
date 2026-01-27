// API Client
export { apiClient } from './client';

// Auth API
export {
  sendOtp,
  verifyOtp,
  getCurrentUser,
  logout,
  getStoredAuth,
  type SendOtpRequest,
  type SendOtpResponse,
  type VerifyOtpRequest,
  type VerifyOtpResponse,
  type User,
  type AuthState,
} from './auth';

// Salon Management API
export {
  createSalon,
  updateSalon,
  approveSalon,
  listSalons,
  getSalonById,
  getSalonWithContact,
  type Salon,
  type CreateSalonData,
  type UpdateSalonData,
  type ApproveSalonData,
  type ListSalonsParams,
} from './salons';

// Booking Management API
export {
  createBooking,
  cancelBooking,
  completeBooking,
  listBookings,
  getAvailableSlots,
  getSalonServices,
  type Booking,
  type Slot,
  type Service,
  type CreateBookingData,
  type CancelBookingData,
  type CompleteBookingData,
  type ListBookingsParams,
} from './bookings';

// User Management API
export {
  updateUser,
  listUsers,
  manageUserRole,
  getCurrentUserProfile,
  getCurrentUserRoles,
  getCurrentUserSalonMemberships,
  type UpdateUserData,
  type ListUsersParams as ListUsersParameters,
  type ManageRoleData,
  type UserRole,
  type SalonMembership,
} from './users';
