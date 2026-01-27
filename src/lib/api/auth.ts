import apiClient from './client';

export interface SendOtpRequest {
  phone: string;
}

export interface SendOtpResponse {
  success: boolean;
  token: string;
  message?: string;
}

export interface VerifyOtpRequest {
  phone: string;
  otp: string;
  token: string;
  mode: 'login' | 'signup';
  fullName?: string;
}

export interface VerifyOtpResponse {
  success: boolean;
  user: User;
  token: string;
  message?: string;
}

export interface User {
  id: string;
  phone: string;
  fullName: string;
  email?: string;
  avatarUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
}

// Send OTP to phone number
export async function sendOtp(data: SendOtpRequest): Promise<SendOtpResponse> {
  const response = await apiClient.post<SendOtpResponse>('/auth/send-otp', data);
  return response.data;
}

// Verify OTP and authenticate user
export async function verifyOtp(data: VerifyOtpRequest): Promise<VerifyOtpResponse> {
  const response = await apiClient.post<VerifyOtpResponse>('/auth/verify-otp', data);
  
  // Store token and user on successful verification
  if (response.data.success && response.data.token) {
    localStorage.setItem('auth_token', response.data.token);
    localStorage.setItem('user', JSON.stringify(response.data.user));
  }
  
  return response.data;
}

// Get current authenticated user
export async function getCurrentUser(): Promise<User | null> {
  try {
    const response = await apiClient.get<{ user: User }>('/auth/me');
    return response.data.user;
  } catch {
    return null;
  }
}

// Logout user
export async function logout(): Promise<void> {
  try {
    await apiClient.post('/auth/logout');
  } finally {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user');
  }
}

// Get stored auth state from localStorage
export function getStoredAuth(): AuthState {
  const token = localStorage.getItem('auth_token');
  const userStr = localStorage.getItem('user');
  const user = userStr ? JSON.parse(userStr) : null;
  
  return {
    user,
    token,
    isAuthenticated: !!token && !!user,
  };
}
