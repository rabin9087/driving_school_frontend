import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import salonRegistrationReducer from './slices/salonRegistrationSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    salonRegistration: salonRegistrationReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
