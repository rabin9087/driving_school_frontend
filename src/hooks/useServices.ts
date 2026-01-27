import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getServices,
  createService,
  updateService,
  deleteService,
  type CreateServiceData,
  type UpdateServiceData,
} from '@/lib/api/services';

// Query keys
export const serviceKeys = {
  all: ['services'] as const,
  list: (salonId: string) => [...serviceKeys.all, 'list', salonId] as const,
};

// Get services for a salon
export function useServices(salonId: string) {
  return useQuery({
    queryKey: serviceKeys.list(salonId),
    queryFn: () => getServices(salonId),
    enabled: !!salonId,
  });
}

// Create service mutation
export function useCreateService() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: CreateServiceData) => createService(data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: serviceKeys.list(variables.salonId) });
    },
  });
}

// Update service mutation
export function useUpdateService() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: UpdateServiceData) => updateService(data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: serviceKeys.list(variables.salonId) });
    },
  });
}

// Delete service mutation
export function useDeleteService() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ salonId, serviceId }: { salonId: string; serviceId: string }) =>
      deleteService(salonId, serviceId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: serviceKeys.list(variables.salonId) });
    },
  });
}
