import apiClient from './client';

export interface Slot {
  id: string;
  salonId: string;
  date: string;
  startTime: string;
  endTime: string;
  capacity: number;
  bookedCount: number;
  available?: number;
  createdAt: string;
}

export interface GenerateSlotsData {
  salonId: string;
  startDate?: string;
  endDate?: string;
  slotDurationMinutes: number;
  defaultCapacity: number;
}

export interface UpdateSlotData {
  salonId: string;
  slotId: string;
  capacity?: number;
}

// Get slots for a specific date
export async function getSlots(salonId: string, date: string): Promise<Slot[]> {
  const response = await apiClient.get<{ slots: Slot[] }>(`/salons/${salonId}/slots`, {
    params: { date },
  });
  return response.data.slots;
}

// Generate slots automatically
export async function generateSlots(data: GenerateSlotsData): Promise<{ slotsCreated: number }> {
  const { salonId, ...params } = data;
  const response = await apiClient.post<{ success: boolean; slotsCreated: number }>(
    `/salons/${salonId}/slots/generate`,
    params
  );
  return { slotsCreated: response.data.slotsCreated };
}

// Update a slot's capacity
export async function updateSlot(data: UpdateSlotData): Promise<Slot> {
  const { salonId, slotId, ...updateData } = data;
  const response = await apiClient.put<{ success: boolean; slot: Slot }>(
    `/salons/${salonId}/slots/${slotId}`,
    updateData
  );
  return response.data.slot;
}

// Delete a slot
export async function deleteSlot(salonId: string, slotId: string): Promise<void> {
  await apiClient.delete(`/salons/${salonId}/slots/${slotId}`);
}
