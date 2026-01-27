import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface OperatingHours {
  [day: string]: { open: string; close: string; closed: boolean };
}

interface SalonFormData {
  // Step 1: Basic Info
  name: string;
  description: string;
  
  // Step 2: Contact & Location
  address: string;
  city: string;
  phone: string;
  email: string;
  
  // Step 3: Operating Hours
  operatingHours: OperatingHours;
  
  // Step 4: Services (preview)
  initialServices: { name: string; duration: number; price: number }[];
}

interface SalonRegistrationState {
  currentStep: number;
  totalSteps: number;
  formData: SalonFormData;
  isSubmitting: boolean;
  error: string | null;
  isComplete: boolean;
}

const defaultOperatingHours: OperatingHours = {
  monday: { open: '09:00', close: '18:00', closed: false },
  tuesday: { open: '09:00', close: '18:00', closed: false },
  wednesday: { open: '09:00', close: '18:00', closed: false },
  thursday: { open: '09:00', close: '18:00', closed: false },
  friday: { open: '09:00', close: '18:00', closed: false },
  saturday: { open: '10:00', close: '16:00', closed: false },
  sunday: { open: '10:00', close: '16:00', closed: true },
};

const initialState: SalonRegistrationState = {
  currentStep: 1,
  totalSteps: 4,
  formData: {
    name: '',
    description: '',
    address: '',
    city: '',
    phone: '',
    email: '',
    operatingHours: defaultOperatingHours,
    initialServices: [],
  },
  isSubmitting: false,
  error: null,
  isComplete: false,
};

const salonRegistrationSlice = createSlice({
  name: 'salonRegistration',
  initialState,
  reducers: {
    nextStep: (state) => {
      if (state.currentStep < state.totalSteps) {
        state.currentStep += 1;
      }
    },
    prevStep: (state) => {
      if (state.currentStep > 1) {
        state.currentStep -= 1;
      }
    },
    goToStep: (state, action: PayloadAction<number>) => {
      if (action.payload >= 1 && action.payload <= state.totalSteps) {
        state.currentStep = action.payload;
      }
    },
    updateFormData: (state, action: PayloadAction<Partial<SalonFormData>>) => {
      state.formData = { ...state.formData, ...action.payload };
    },
    updateOperatingHours: (state, action: PayloadAction<{ day: string; data: Partial<OperatingHours[string]> }>) => {
      const { day, data } = action.payload;
      state.formData.operatingHours[day] = {
        ...state.formData.operatingHours[day],
        ...data,
      };
    },
    addService: (state, action: PayloadAction<{ name: string; duration: number; price: number }>) => {
      state.formData.initialServices.push(action.payload);
    },
    removeService: (state, action: PayloadAction<number>) => {
      state.formData.initialServices.splice(action.payload, 1);
    },
    setSubmitting: (state, action: PayloadAction<boolean>) => {
      state.isSubmitting = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    setComplete: (state, action: PayloadAction<boolean>) => {
      state.isComplete = action.payload;
    },
    resetRegistration: () => initialState,
  },
});

export const {
  nextStep,
  prevStep,
  goToStep,
  updateFormData,
  updateOperatingHours,
  addService,
  removeService,
  setSubmitting,
  setError,
  setComplete,
  resetRegistration,
} = salonRegistrationSlice.actions;

export default salonRegistrationSlice.reducer;
