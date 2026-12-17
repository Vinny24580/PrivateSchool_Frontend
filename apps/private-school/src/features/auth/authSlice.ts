
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { apiInstance } from '../../services/api';

interface LoginPayload {
  email: string;
  password: string;
}

interface User {
  id?: string | number;
  name?: string;
  email?: string;
  [key: string]: unknown;
}

interface LoginResponse {
  token: string;
  user: User;
}

export interface AuthState {
  user: User | null;
  loading: boolean;
  error: string | null;
  isAuthenticated: boolean;
}

const getStoredToken = (): string | null => {
  if (typeof window === 'undefined') return null;
  return sessionStorage.getItem('accessToken');
};

export const loginUser = createAsyncThunk<
  LoginResponse,
  LoginPayload,
  { rejectValue: string }
>(
  'auth/loginUser',
  async (payload, { rejectWithValue }) => {
    try {
      const response = await apiInstance.post('/Auth/Login', payload);

      const result: LoginResponse = response.data.responseData;

      if (!result?.token) {
        return rejectWithValue('Authentication token not received');
      }

      sessionStorage.setItem('accessToken', result.token);

      return result;
    } catch (error: unknown) {
      const message =
        (error as { response?: { data?: { message?: string } } })
          ?.response?.data?.message;

      return rejectWithValue(message || 'Login failed');
    }
  }
);

const initialState: AuthState = {
  user: null,
  loading: false,
  error: null,
  isAuthenticated: !!getStoredToken(),
};

const authSlice = createSlice({
  name: 'auth',
  initialState,

  reducers: {
    logout: (state) => {
      state.user = null;
      state.loading = false;
      state.error = null;
      state.isAuthenticated = false;

      if (typeof window !== 'undefined') {
        sessionStorage.removeItem('accessToken');
      }
    },
  },

  extraReducers: (builder) => {
    builder
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.isAuthenticated = true;
        state.error = null;
      })

      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Login failed';
        state.isAuthenticated = false;
      });
  },
});

export const { logout } = authSlice.actions;

export default authSlice.reducer;
