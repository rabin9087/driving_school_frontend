import apiClient from './client';

export interface Salon {
  id: string;
  name: string;
  slug?: string;
  description?: string;
  address: string;
  city: string;
  phone?: string;
  email?: string;
  imageUrl?: string;
  operatingHours: Record<string, { open: string; close: string; closed: boolean }>;
  defaultSlotCapacity: number;
  status: 'pending' | 'approved' | 'rejected' | 'suspended';
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateSalonData {
  name: string;
  description?: string;
  address: string;
  city: string;
  phone?: string;
  email?: string;
  operatingHours?: Record<string, { open: string; close: string; closed: boolean }>;
}

export interface UpdateSalonData extends Partial<CreateSalonData> {
  salonId: string;
  defaultSlotCapacity?: number;
  imageUrl?: string;
}

export interface ApproveSalonData {
  salonId: string;
  action: 'approve' | 'reject' | 'suspend';
  reason?: string;
}

export interface ListSalonsParams {
  status?: string;
  city?: string;
  search?: string;
  page?: number;
  limit?: number;
  includeOwn?: boolean;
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

// Create a new salon
export async function createSalon(data: CreateSalonData): Promise<Salon> {
  const response = await apiClient.post<{ success: boolean; salon: Salon }>('/salons', data);
  return response.data.salon;
}

// Update an existing salon
export async function updateSalon(data: UpdateSalonData): Promise<Salon> {
  const { salonId, ...updateData } = data;
  const response = await apiClient.put<{ success: boolean; salon: Salon }>(`/salons/${salonId}`, updateData);
  return response.data.salon;
}

// Approve/reject/suspend a salon (admin only)
export async function approveSalon(data: ApproveSalonData): Promise<Salon> {
  const { salonId, ...actionData } = data;
  const response = await apiClient.post<{ success: boolean; salon: Salon }>(`/salons/${salonId}/approve`, actionData);
  return response.data.salon;
}

// List salons with filters and pagination
export async function listSalons(params: ListSalonsParams = {}): Promise<PaginatedResponse<Salon>> {
  const response = await apiClient.get<PaginatedResponse<Salon>>('/salons', { params });
  return response.data;
}

// Get a single salon with contact info (if authorized)
export async function getSalonById(salonId: string): Promise<Salon | null> {
  try {
    const response = await apiClient.get<{ salon: Salon }>(`/salons/${salonId}`);
    return response.data.salon;
  } catch {
    return null;
  }
}

// Get a single salon with contact info (if authorized)
export async function getSalonBySlug(salonSlug: string): Promise<Salon | null> {
  try {
    const response = await apiClient.get<{ salon: Salon }>(`/salons/name/${salonSlug}`);
    return response.data.salon;
  } catch {
    return null;
  }
}

// Legacy export for compatibility
export const getSalonWithContact = getSalonById;
