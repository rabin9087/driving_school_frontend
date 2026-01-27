import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  createSalon,
  updateSalon,
  approveSalon,
  listSalons,
  getSalonById,
  type CreateSalonData,
  type UpdateSalonData,
  type ApproveSalonData,
  type ListSalonsParams,
  getSalonBySlug,
} from '@/lib/api/salons';

// Query keys
export const salonKeys = {
  all: ['salons'] as const,
  lists: () => [...salonKeys.all, 'list'] as const,
  list: (params: ListSalonsParams) => [...salonKeys.lists(), params] as const,
  details: () => [...salonKeys.all, 'detail'] as const,
  detail: (id: string) => [...salonKeys.details(), id] as const,
};

// List salons
export function useSalons(params: ListSalonsParams = {}) {
  return useQuery({
    queryKey: salonKeys.list(params),
    queryFn: () => listSalons(params),
  });
}

// Get single salon
export function useSalon(salonId: string) {
  return useQuery({
    queryKey: salonKeys.detail(salonId),
    queryFn: () => getSalonById(salonId),
    enabled: !!salonId,
  });
}

export function useSalonSlug(salonSlug: string) {
  return useQuery({
    queryKey: salonKeys.detail(salonSlug),
    queryFn: () => getSalonBySlug(salonSlug),
    enabled: !!salonSlug,
  });
}

// Create salon mutation
export function useCreateSalon() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: CreateSalonData) => createSalon(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: salonKeys.lists() });
    },
  });
}

// Update salon mutation
export function useUpdateSalon() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: UpdateSalonData) => updateSalon(data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: salonKeys.detail(variables.salonId) });
      queryClient.invalidateQueries({ queryKey: salonKeys.lists() });
    },
  });
}

// Approve salon mutation
export function useApproveSalon() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: ApproveSalonData) => approveSalon(data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: salonKeys.detail(variables.salonId) });
      queryClient.invalidateQueries({ queryKey: salonKeys.lists() });
    },
  });
}
