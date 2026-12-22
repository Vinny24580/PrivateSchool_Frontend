import { configureStore } from '@reduxjs/toolkit';
import authReducer from './auth/authSlice';
import form1Reducer from './form1/form1Slice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    form1: form1Reducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
