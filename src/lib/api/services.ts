import apiClient from './client';

export interface Service {
  id: string;
  salonId: string;
  name: string;
  description?: string;
  price: number;
  durationMinutes: number;
  showPrice: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateServiceData {
  salonId: string;
  name: string;
  description?: string;
  price: number;
  durationMinutes: number;
  showPrice?: boolean;
}

export interface UpdateServiceData {
  salonId: string;
  serviceId: string;
  name?: string;
  description?: string;
  price?: number;
  durationMinutes?: number;
  showPrice?: boolean;
  isActive?: boolean;
}

// Get services for a salon
export async function getServices(salonId: string): Promise<Service[]> {
  const response = await apiClient.get<{ services: Service[] }>(`/salons/${salonId}/services`);
  return response.data.services;
}

// Create a new service
export async function createService(data: CreateServiceData): Promise<Service> {
  const { salonId, ...serviceData } = data;
  const response = await apiClient.post<{ success: boolean; service: Service }>(
    `/salons/${salonId}/services`,
    serviceData
  );
  return response.data.service;
}

// Update a service
export async function updateService(data: UpdateServiceData): Promise<Service> {
  const { salonId, serviceId, ...updateData } = data;
  const response = await apiClient.put<{ success: boolean; service: Service }>(
    `/salons/${salonId}/services/${serviceId}`,
    updateData
  );
  return response.data.service;
}

// Delete a service
export async function deleteService(salonId: string, serviceId: string): Promise<void> {
  await apiClient.delete(`/salons/${salonId}/services/${serviceId}`);
}