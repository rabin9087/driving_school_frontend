import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  updateUser,
  listUsers,
  manageUserRole,
  getCurrentUserProfile,
  getCurrentUserRoles,
  getCurrentUserSalonMemberships,
  type UpdateUserData,
  type ListUsersParams,
  type ManageRoleData,
} from '@/lib/api/users';

// Query keys
export const userKeys = {
  all: ['users'] as const,
  lists: () => [...userKeys.all, 'list'] as const,
  list: (params: ListUsersParams) => [...userKeys.lists(), params] as const,
  profile: () => [...userKeys.all, 'profile'] as const,
  roles: () => [...userKeys.all, 'roles'] as const,
  memberships: () => [...userKeys.all, 'memberships'] as const,
};

// Get current user profile
export function useUserProfile() {
  return useQuery({
    queryKey: userKeys.profile(),
    queryFn: getCurrentUserProfile,
    staleTime: 5 * 60 * 1000,
  });
}

// Get current user roles
export function useUserRoles() {
  return useQuery({
    queryKey: userKeys.roles(),
    queryFn: getCurrentUserRoles,
    staleTime: 5 * 60 * 1000,
  });
}

// Get current user salon memberships
export function useUserMemberships() {
  return useQuery({
    queryKey: userKeys.memberships(),
    queryFn: getCurrentUserSalonMemberships,
    staleTime: 5 * 60 * 1000,
  });
}

// List users
export function useUsers(params: ListUsersParams = {}) {
  return useQuery({
    queryKey: userKeys.list(params),
    queryFn: () => listUsers(params),
  });
}

// Update user mutation
export function useUpdateUser() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: UpdateUserData) => updateUser(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: userKeys.profile() });
      queryClient.invalidateQueries({ queryKey: userKeys.lists() });
    },
  });
}

// Manage user role mutation
export function useManageUserRole() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: ManageRoleData) => manageUserRole(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: userKeys.roles() });
      queryClient.invalidateQueries({ queryKey: userKeys.lists() });
    },
  });
}
