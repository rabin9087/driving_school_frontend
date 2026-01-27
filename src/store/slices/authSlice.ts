import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface AuthState {
  step: 'phone' | 'otp' | 'details' | 'complete';
  phone: string;
  countryCode: string;
  isLoading: boolean;
  error: string | null;
  mode: 'login' | 'signup';
}

const initialState: AuthState = {
  step: 'phone',
  phone: '',
  countryCode: 'AU',
  isLoading: false,
  error: null,
  mode: 'login',
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setMode: (state, action: PayloadAction<'login' | 'signup'>) => {
      state.mode = action.payload;
      state.step = 'phone';
      state.error = null;
    },
    setPhone: (state, action: PayloadAction<string>) => {
      state.phone = action.payload;
    },
    setCountryCode: (state, action: PayloadAction<string>) => {
      state.countryCode = action.payload;
    },
    setStep: (state, action: PayloadAction<AuthState['step']>) => {
      state.step = action.payload;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    resetAuth: () => initialState,
  },
});

export const { setMode, setPhone, setCountryCode, setStep, setLoading, setError, resetAuth } = authSlice.actions;
export default authSlice.reducer;
