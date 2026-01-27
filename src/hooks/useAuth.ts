import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  sendOtp,
  verifyOtp,
  getCurrentUser,
  logout,
  type SendOtpRequest,
  type VerifyOtpRequest,
} from '@/lib/api/auth';

// Query keys
export const authKeys = {
  all: ['auth'] as const,
  user: () => [...authKeys.all, 'user'] as const,
};

// Get current user
export function useCurrentUser() {
  return useQuery({
    queryKey: authKeys.user(),
    queryFn: getCurrentUser,
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: false,
  });
}

// Send OTP mutation
export function useSendOtp() {
  return useMutation({
    mutationFn: (data: SendOtpRequest) => sendOtp(data),
  });
}

// Verify OTP mutation
export function useVerifyOtp() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: VerifyOtpRequest) => verifyOtp(data),
    onSuccess: (data) => {
      if (data.success && data.user) {
        queryClient.setQueryData(authKeys.user(), data.user);
      }
    },
  });
}

// Logout mutation
export function useLogout() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: logout,
    onSuccess: () => {
      queryClient.setQueryData(authKeys.user(), null);
      queryClient.clear();
    },
  });
}
