import apiClient from './client';
import type { User } from './auth';

export interface UpdateUserData {
  userId?: string;
  fullName?: string;
  phone?: string;
  avatarUrl?: string;
}

export interface ListUsersParams {
  salonId?: string;
  search?: string;
  page?: number;
  limit?: number;
}

export interface ManageRoleData {
  userId: string;
  role: 'super_admin' | 'salon_admin' | 'salon_staff' | 'user';
  action: 'add' | 'remove';
  salonId?: string;
}

export interface UserRole {
  role: 'super_admin' | 'salon_admin' | 'salon_staff' | 'user';
}

export interface SalonMembership {
  salonId: string;
  role: 'salon_admin' | 'salon_staff';
  salonName: string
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

// Update user profile
export async function updateUser(data: UpdateUserData): Promise<User> {
  const { userId, ...updateData } = data;
  const url = userId ? `/users/${userId}` : '/users/me';
  const response = await apiClient.put<{ success: boolean; user: User }>(url, updateData);
  return response.data.user;
}

// List users (admin only or salon staff for their salon)
export async function listUsers(params: ListUsersParams = {}): Promise<PaginatedResponse<User>> {
  const response = await apiClient.get<PaginatedResponse<User>>('/users', { params });
  return response.data;
}

// Manage user roles (admin only)
export async function manageUserRole(data: ManageRoleData): Promise<{ success: boolean; message: string }> {
  const response = await apiClient.post<{ success: boolean; message: string }>('/users/roles', data);
  return response.data;
}

// Get current user profile
export async function getCurrentUserProfile(): Promise<User | null> {
  try {
    const response = await apiClient.get<{ user: User }>('/users/me');
    return response.data.user;
  } catch {
    return null;
  }
}

// Get current user's roles
export async function getCurrentUserRoles(): Promise<UserRole[]> {
  try {
    const response = await apiClient.get<{ roles: UserRole[] }>('/users/me/roles');
    return response.data.roles;
  } catch {
    return [];
  }
}

// Get current user's salon memberships
export async function getCurrentUserSalonMemberships(): Promise<SalonMembership[]> {
  try {
    const response = await apiClient.get<{ memberships: SalonMembership[] }>('/users/me/memberships');
    return response.data.memberships;
  } catch {
    return [];
  }
}
