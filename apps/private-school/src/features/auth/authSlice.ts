import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { apiInstance } from '../../services/api';
import {
  AuthState,
  CaptchaResponse,
  CheckUserDuplicatePayload,
  ForgetPasswordPayload,
  ForgetUserNamePayload,
  GenericApiResponse,
  LoginOtpResponse,
  PasswordLoginPayload,
  SchoolRegisterPayload,
  LoginOtpPayload,
  User,
  VerifyOtpPayload,
  LoginOtpApiResponse,
} from './authTypes';

const getStoredSessionId = (): string | null => {
  if (typeof window === 'undefined') return null;
  return sessionStorage.getItem('accessToken');
};

const getStoredUser = (): User | null => {
  if (typeof window === 'undefined') return null;
  const raw = sessionStorage.getItem('authUser');
  if (!raw) return null;
  try {
    return JSON.parse(raw) as User;
  } catch {
    return null;
  }
};

const extractErrorMessage = (error: unknown, fallback: string): string => {
  const err = error as {
    response?: { data?: { message?: string; title?: string } };
    message?: string;
  };
  return (
    err?.response?.data?.message ||
    err?.response?.data?.title ||
    err?.message ||
    fallback
  );
};

// 1. GET Generate Captcha: /Captcha
export const fetchCaptcha = createAsyncThunk<
  CaptchaResponse,
  void,
  { rejectValue: string }
>('auth/fetchCaptcha', async (_, { rejectWithValue }) => {
  try {
    const response = await apiInstance.get('/Captcha');
    return (
      response.data?.response ?? response.data?.responseData ?? response.data
    );
  } catch (error: unknown) {
    return rejectWithValue(
      extractErrorMessage(error, 'Failed to load captcha')
    );
  }
});

// 2. POST Password Login: /Account/Login
export const loginWithPassword = createAsyncThunk<
  User,
  PasswordLoginPayload,
  { rejectValue: string }
>('auth/loginWithPassword', async (payload, { rejectWithValue }) => {
  try {
    const response = await apiInstance.post('/Account/Login', payload);

    if (response.data?.status === false) {
      return rejectWithValue(response.data?.message || 'Login failed');
    }

    const userData: User =
      response.data?.response ?? response.data?.responseData ?? response.data;
    const authToken = userData?.token || userData?.sessionId;

    if (!authToken) {
      return rejectWithValue('Session ID not received from server');
    }

    sessionStorage.setItem('accessToken', authToken);
    sessionStorage.setItem('authUser', JSON.stringify(userData));

    return userData;
  } catch (error: unknown) {
    return rejectWithValue(
      extractErrorMessage(error, 'Invalid username, password, or captcha')
    );
  }
});

// 3a. POST Login Via OTP (Send OTP): /Account/LoginViaOtp
const formatMaskedMobile = (mobile?: number | string): string => {
  if (!mobile) return '+91 98••••••21';
  const str = String(mobile);
  if (str.length < 4) return `+91 ${str}`;
  return `+91 ${str.slice(0, 2)}••••••${str.slice(-2)}`;
};

// 3a. POST Login Via OTP (Send OTP): /Account/LoginViaOtp
export const LoginWithOtp = createAsyncThunk<
  LoginOtpResponse,
  LoginOtpPayload,
  { rejectValue: string }
>('auth/LoginWithOtp', async (payload, { rejectWithValue }) => {
  try {
    const response = await apiInstance.post<LoginOtpApiResponse>(
      '/Account/LoginViaOtp',
      payload
    );

    const apiData = response.data;

    if (!apiData.status || !apiData.response?.isValidate) {
      return rejectWithValue(apiData.message || 'OTP verification failed');
    }

    const loginData = apiData.response;

    if (!loginData.token) {
      return rejectWithValue('Authentication token not received');
    }

    // Save token
    sessionStorage.setItem('accessToken', loginData.token);

    // Save user details
    sessionStorage.setItem('authUser', JSON.stringify(loginData.userDetails));

    return loginData;
  } catch (error: unknown) {
    return rejectWithValue(
      extractErrorMessage(error, 'OTP verification failed')
    );
  }
});

// 3b. POST Login Via OTP (Verify OTP): /Account/ResendOtp
export const ResendLoginOtp = createAsyncThunk<
  User,
  VerifyOtpPayload,
  { rejectValue: string }
>('auth/ResendLoginOtp', async (payload, { rejectWithValue }) => {
  try {
    const response = await apiInstance.post('/Account/ResendOtp', payload);

    if (response.data?.status === false) {
      return rejectWithValue(response.data?.message || 'Invalid OTP');
    }

    const userData: User =
      response.data?.response ?? response.data?.responseData ?? response.data;
    const authToken = userData?.token || userData?.sessionId;

    if (!authToken) {
      return rejectWithValue('OTP verification failed');
    }

    sessionStorage.setItem('accessToken', authToken);
    sessionStorage.setItem('authUser', JSON.stringify(userData));

    return userData;
  } catch (error: unknown) {
    return rejectWithValue(extractErrorMessage(error, 'Invalid OTP'));
  }
});

// 4. POST School User Register: /Account/SchoolUserRegister
export const registerSchoolUser = createAsyncThunk<
  GenericApiResponse,
  SchoolRegisterPayload,
  { rejectValue: string }
>('auth/registerSchoolUser', async (payload, { rejectWithValue }) => {
  try {
    const response = await apiInstance.post(
      '/Account/SchoolUserRegister',
      payload
    );
    if (response.data?.status === false) {
      return rejectWithValue(response.data?.message || 'Registration failed');
    }
    return response.data;
  } catch (error: unknown) {
    return rejectWithValue(
      extractErrorMessage(error, 'School registration failed')
    );
  }
});

// 5. POST Check User Duplicate: /Account/CheckUserDuplicate
export const checkUserDuplicate = createAsyncThunk<
  { isDuplicate: boolean; message?: string },
  CheckUserDuplicatePayload,
  { rejectValue: string }
>('auth/checkUserDuplicate', async (payload, { rejectWithValue }) => {
  try {
    const response = await apiInstance.post(
      '/Account/CheckUserDuplicate',
      payload
    );
    const data = response.data;
    return {
      isDuplicate: Boolean(
        data?.isDuplicate ??
          data?.response?.isDuplicate ??
          data?.status === false
      ),
      message: data?.message,
    };
  } catch (error: unknown) {
    return rejectWithValue(
      extractErrorMessage(error, 'Error checking user availability')
    );
  }
});

// 6. POST Forgot Password: /Account/ForgetPassword
export const forgetPassword = createAsyncThunk<
  GenericApiResponse,
  ForgetPasswordPayload,
  { rejectValue: string }
>('auth/forgetPassword', async (payload, { rejectWithValue }) => {
  try {
    const response = await apiInstance.post('/Account/ForgetPassword', payload);
    if (response.data?.status === false) {
      return rejectWithValue(
        response.data?.message || 'Password recovery failed'
      );
    }
    return response.data;
  } catch (error: unknown) {
    return rejectWithValue(
      extractErrorMessage(error, 'Failed to recover password')
    );
  }
});

// 7. POST Forgot Username: /Account/ForgetUserName
export const forgetUserName = createAsyncThunk<
  GenericApiResponse,
  ForgetUserNamePayload,
  { rejectValue: string }
>('auth/forgetUserName', async (payload, { rejectWithValue }) => {
  try {
    const response = await apiInstance.post('/Account/ForgetUserName', payload);
    if (response.data?.status === false) {
      return rejectWithValue(
        response.data?.message || 'Username recovery failed'
      );
    }
    return response.data;
  } catch (error: unknown) {
    return rejectWithValue(
      extractErrorMessage(error, 'Failed to recover username')
    );
  }
});

const initialState: AuthState = {
  user: getStoredUser(),
  sessionId: getStoredSessionId(),
  loading: false,
  captchaLoading: false,
  duplicateCheckLoading: false,
  captchaData: null,
  maskedMobile: null,
  successMessage: null,
  isDuplicateUser: null,
  duplicateMessage: null,
  error: null,
  isAuthenticated: !!getStoredSessionId(),
  otpSessionData: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearAuthMessages: (state) => {
      state.error = null;
      state.successMessage = null;
    },
    resetDuplicateStatus: (state) => {
      state.isDuplicateUser = null;
      state.duplicateMessage = null;
    },
    logout: (state) => {
      state.user = null;
      state.sessionId = null;
      state.loading = false;
      state.captchaLoading = false;
      state.duplicateCheckLoading = false;
      state.captchaData = null;
      state.otpSessionData = null;
      state.maskedMobile = null;
      state.successMessage = null;
      state.error = null;
      state.isDuplicateUser = null;
      state.duplicateMessage = null;
      state.isAuthenticated = false;
      if (typeof window !== 'undefined') {
        sessionStorage.clear();
      }
      // if (typeof window !== 'undefined') {
      //   sessionStorage.removeItem('accessToken');
      //   sessionStorage.removeItem('authUser');
      // }
    },
  },
  extraReducers: (builder) => {
    builder
      // 1. Fetch Captcha
      .addCase(fetchCaptcha.pending, (state) => {
        state.captchaLoading = true;
      })
      .addCase(fetchCaptcha.fulfilled, (state, action) => {
        state.captchaLoading = false;
        state.captchaData = action.payload;
      })
      .addCase(fetchCaptcha.rejected, (state, action) => {
        state.captchaLoading = false;
        state.error = action.payload || 'Captcha load failed';
      })

      // 2. Password Login
      .addCase(loginWithPassword.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginWithPassword.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
        state.sessionId = action.payload.sessionId;
        state.isAuthenticated = true;
        state.error = null;
      })
      .addCase(loginWithPassword.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Login failed';
        state.isAuthenticated = false;
      })

      // 3a. Send Login OTP
      .addCase(LoginWithOtp.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(LoginWithOtp.fulfilled, (state, action) => {
        state.loading = false;

        // User details from OTP response
        state.user = {
          ...action.payload.userDetails,
          token: action.payload.token,
        };

        // JWT token
        state.sessionId = action.payload.token;

        state.isAuthenticated = true;
        state.maskedMobile = formatMaskedMobile(
          action.payload.userDetails.mobileNo1
        );

        state.error = null;
      })

      .addCase(LoginWithOtp.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'OTP verification failed';
        state.isAuthenticated = false;
      })

      // 3b. Verify Login OTP
      .addCase(ResendLoginOtp.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(ResendLoginOtp.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
        state.sessionId = action.payload.sessionId;
        state.isAuthenticated = true;
        state.error = null;
      })
      .addCase(ResendLoginOtp.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'OTP verification failed';
        state.isAuthenticated = false;
      })

      // 4. School User Register
      .addCase(registerSchoolUser.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.successMessage = null;
      })
      .addCase(registerSchoolUser.fulfilled, (state, action) => {
        state.loading = false;
        state.successMessage =
          action.payload?.message || 'School registered successfully!';
        state.error = null;
      })
      .addCase(registerSchoolUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Registration failed';
      })

      // 5. Check User Duplicate
      .addCase(checkUserDuplicate.pending, (state) => {
        state.duplicateCheckLoading = true;
        state.duplicateMessage = null;
      })
      .addCase(checkUserDuplicate.fulfilled, (state, action) => {
        state.duplicateCheckLoading = false;
        state.isDuplicateUser = action.payload.isDuplicate;
        state.duplicateMessage = action.payload.message || null;
      })
      .addCase(checkUserDuplicate.rejected, (state, action) => {
        state.duplicateCheckLoading = false;
        state.duplicateMessage = action.payload || null;
      })

      // 6. Forget Password
      .addCase(forgetPassword.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.successMessage = null;
      })
      .addCase(forgetPassword.fulfilled, (state, action) => {
        state.loading = false;
        state.successMessage =
          action.payload?.message ||
          'Password reset instructions sent to your registered contact.';
      })
      .addCase(forgetPassword.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Failed to recover password';
      })

      // 7. Forget Username
      .addCase(forgetUserName.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.successMessage = null;
      })
      .addCase(forgetUserName.fulfilled, (state, action) => {
        state.loading = false;
        state.successMessage =
          action.payload?.message ||
          'Username details sent to your registered contact.';
      })
      .addCase(forgetUserName.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Failed to recover username';
      });
  },
});

export const { logout, clearAuthMessages, resetDuplicateStatus } =
  authSlice.actions;
export const clearAuthError = clearAuthMessages;
export default authSlice.reducer;
