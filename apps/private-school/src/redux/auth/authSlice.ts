import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { apiInstance } from '../../services/api';
import {
  AuthState,
  CaptchaResponse,
  CheckUserDuplicatePayload,
  DistrictItem,
  DuplicateCheckType,
  ForgetPasswordPayload,
  ForgetUserNamePayload,
  GenericApiResponse,
  LoginOtpResponse,
  LoginApiResponse,
  LoginPasswordResponse,
  LoginPasswordResult,
  PasswordLoginPayload,
  SchoolRegisterPayload,
  LoginOtpPayload,
  StateItem,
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
    response?: {
      data?: {
        message?: string;
        title?: string;
        errors?: Record<string, string[]>;
        response?: {
          msg?: string;
          message?: string;
        };
      };
    };
    message?: string;
  };

  const data = err?.response?.data;

  if (data?.errors && typeof data.errors === 'object') {
    const validationMessages = Object.values(data.errors)
      .flat()
      .filter(Boolean);
    if (validationMessages.length > 0) {
      return validationMessages.join(' ');
    }
  }

  return (
    data?.response?.msg ||
    data?.response?.message ||
    data?.message ||
    data?.title ||
    err?.message ||
    fallback
  );
};

const resetAuthState = (state: AuthState) => {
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
  state.isMobileDuplicate = false;
  state.isMailDuplicate = false;
  state.mobileDuplicateMessage = null;
  state.mailDuplicateMessage = null;
  state.isAuthenticated = false;
  state.isOtp = true;

  if (typeof window !== 'undefined') {
    sessionStorage.clear();
  }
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
  LoginPasswordResult,
  PasswordLoginPayload,
  { rejectValue: string }
>('auth/loginWithPassword', async (payload, { rejectWithValue }) => {
  try {
    const response = await apiInstance.post<LoginApiResponse>(
      '/Account/Login',
      payload
    );
    const apiData = response.data;

    if (apiData?.status === false) {
      return rejectWithValue(apiData?.message || 'Login failed');
    }

    const loginData = apiData?.response ?? apiData?.responseData ?? apiData;
    const nestedData = loginData as LoginPasswordResponse;
    const userDetails: User = nestedData?.userDetails ?? (loginData as User);

    if (!userDetails || typeof userDetails.userId !== 'number') {
      return rejectWithValue('Invalid login response');
    }

    const otpBasedLogin = nestedData?.otpBasedLogin ?? true;
    const token =
      nestedData?.token ?? userDetails?.token ?? userDetails?.sessionId ?? null;

    if (!otpBasedLogin && !token) {
      return rejectWithValue('Authentication token not received');
    }

    if (token) {
      sessionStorage.setItem('accessToken', token);
    } else {
      sessionStorage.removeItem('accessToken');
    }

    sessionStorage.setItem('authUser', JSON.stringify(userDetails));

    return {
      userDetails,
      token,
      otpBasedLogin,
    };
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

    sessionStorage.setItem('accessToken', loginData.token);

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
      const apiErrMsg =
        (response.data?.response as { msg?: string; message?: string })?.msg ||
        (response.data?.response as { msg?: string; message?: string })
          ?.message ||
        response.data?.message ||
        'Registration failed';
      return rejectWithValue(apiErrMsg);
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
  { type: DuplicateCheckType; isDuplicate: boolean; message?: string },
  CheckUserDuplicatePayload,
  { rejectValue: string }
>('auth/checkUserDuplicate', async (payload, { rejectWithValue }) => {
  try {
    const response = await apiInstance.post(
      '/Account/CheckUserDuplicate',
      payload
    );
    const data = response.data;

    const isDuplicate = Boolean(
      typeof data?.response === 'boolean'
        ? data.response
        : data?.isDuplicate ??
            data?.response?.isDuplicate ??
            data?.responseData?.isDuplicate ??
            data?.status === false
    );

    const fallbackDupMsg =
      payload.type === 'Mobile'
        ? 'This mobile number is already registered.'
        : 'This email ID is already registered.';

    return {
      type: payload.type,
      isDuplicate,
      message: isDuplicate ? data?.message || fallbackDupMsg : data?.message,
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
      const apiErrMsg =
        (response.data?.response as { msg?: string; message?: string })?.msg ||
        (response.data?.response as { msg?: string; message?: string })
          ?.message ||
        response.data?.message ||
        'Password recovery failed';
      return rejectWithValue(apiErrMsg);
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
      const apiErrMsg =
        (response.data?.response as { msg?: string; message?: string })?.msg ||
        (response.data?.response as { msg?: string; message?: string })
          ?.message ||
        response.data?.message ||
        'Username recovery failed';
      return rejectWithValue(apiErrMsg);
    }
    return response.data;
  } catch (error: unknown) {
    return rejectWithValue(
      extractErrorMessage(error, 'Failed to recover username')
    );
  }
});

// 8. GET States: /Common/GetStates
export const fetchStates = createAsyncThunk<
  StateItem[],
  void,
  { rejectValue: string }
>('auth/fetchStates', async (_, { rejectWithValue }) => {
  try {
    const response = await apiInstance.get<GenericApiResponse<StateItem[]>>(
      '/Common/GetStates'
    );
    if (response.data?.status === false) {
      return rejectWithValue(response.data?.message || 'Failed to load states');
    }
    return Array.isArray(response.data?.response) ? response.data.response : [];
  } catch (error: unknown) {
    return rejectWithValue(extractErrorMessage(error, 'Failed to load states'));
  }
});

// 9. GET Districts by StateLGDCode: /Common/GetDistrict?StateLGDCode=35
export const fetchDistricts = createAsyncThunk<
  DistrictItem[],
  number | string,
  { rejectValue: string }
>('auth/fetchDistricts', async (stateLGDCode, { rejectWithValue }) => {
  try {
    const response = await apiInstance.get<GenericApiResponse<DistrictItem[]>>(
      '/Common/GetDistrict',
      {
        params: { StateLGDCode: Number(stateLGDCode) },
      }
    );
    if (response.data?.status === false) {
      return rejectWithValue(
        response.data?.message || 'Failed to load districts'
      );
    }
    return Array.isArray(response.data?.response) ? response.data.response : [];
  } catch (error: unknown) {
    return rejectWithValue(
      extractErrorMessage(error, 'Failed to load districts')
    );
  }
});

// 10. POST Logout: /Account/Logout
export const logoutUser = createAsyncThunk<
  string,
  void,
  { rejectValue: string }
>('auth/logoutUser', async (_, { rejectWithValue }) => {
  try {
    const response = await apiInstance.post('/Account/Logout');
    return (
      response.data?.response ||
      response.data?.message ||
      'Logged out successfully'
    );
  } catch (error: unknown) {
    return rejectWithValue(extractErrorMessage(error, 'Logout failed'));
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
  isMobileDuplicate: false,
  isMailDuplicate: false,
  mobileDuplicateMessage: null,
  mailDuplicateMessage: null,
  error: null,
  isAuthenticated: !!getStoredSessionId(),
  isOtp: true,
  otpSessionData: null,
  states: [],
  districts: [],
  statesLoading: false,
  districtsLoading: false,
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
      state.isMobileDuplicate = false;
      state.isMailDuplicate = false;
      state.mobileDuplicateMessage = null;
      state.mailDuplicateMessage = null;
    },
    clearFieldDuplicateStatus: (
      state,
      action: { payload: DuplicateCheckType }
    ) => {
      if (action.payload === 'Mobile') {
        state.isMobileDuplicate = false;
        state.mobileDuplicateMessage = null;
      } else if (action.payload === 'Mail') {
        state.isMailDuplicate = false;
        state.mailDuplicateMessage = null;
      }
      state.isDuplicateUser = state.isMobileDuplicate || state.isMailDuplicate;
      state.duplicateMessage =
        state.mobileDuplicateMessage || state.mailDuplicateMessage || null;
    },
    clearDistricts: (state) => {
      state.districts = [];
    },
    logout: (state) => {
      resetAuthState(state);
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
        state.user = action.payload.userDetails;
        state.sessionId = action.payload.token;
        state.maskedMobile = formatMaskedMobile(
          action.payload.userDetails.mobileNo1
        );
        state.isOtp = action.payload.otpBasedLogin;
        state.isAuthenticated = !action.payload.otpBasedLogin;
        state.error = null;
      })
      .addCase(loginWithPassword.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Login failed';
        state.isAuthenticated = false;
        state.isOtp = true;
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
        state.isOtp = false;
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
        const apiMsg =
          typeof action.payload?.response === 'string' &&
          action.payload.response !== 'Success'
            ? action.payload.response
            : action.payload?.message;

        state.successMessage = apiMsg || 'School registered successfully!';
        state.error = null;
      })
      .addCase(registerSchoolUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Registration failed';
      })

      // 5. Check User Duplicate ({ type: 'Mobile' | 'Mail', value: string })
      .addCase(checkUserDuplicate.pending, (state, action) => {
        state.duplicateCheckLoading = true;
        if (action.meta.arg.type === 'Mobile') {
          state.mobileDuplicateMessage = null;
        } else if (action.meta.arg.type === 'Mail') {
          state.mailDuplicateMessage = null;
        }
      })
      .addCase(checkUserDuplicate.fulfilled, (state, action) => {
        state.duplicateCheckLoading = false;
        const { type, isDuplicate, message } = action.payload;

        if (type === 'Mobile') {
          state.isMobileDuplicate = isDuplicate;
          state.mobileDuplicateMessage = isDuplicate
            ? message || 'Mobile number already registered.'
            : null;
        } else if (type === 'Mail') {
          state.isMailDuplicate = isDuplicate;
          state.mailDuplicateMessage = isDuplicate
            ? message || 'Email ID already registered.'
            : null;
        }

        state.isDuplicateUser =
          state.isMobileDuplicate || state.isMailDuplicate;
        state.duplicateMessage =
          state.mobileDuplicateMessage || state.mailDuplicateMessage || null;
      })
      .addCase(checkUserDuplicate.rejected, (state, action) => {
        state.duplicateCheckLoading = false;
        const type = action.meta.arg.type;
        const errMsg = action.payload || 'Error checking user availability';

        if (type === 'Mobile') {
          state.isMobileDuplicate = true;
          state.mobileDuplicateMessage = errMsg;
        } else if (type === 'Mail') {
          state.isMailDuplicate = true;
          state.mailDuplicateMessage = errMsg;
        }

        state.isDuplicateUser =
          state.isMobileDuplicate || state.isMailDuplicate;
        state.duplicateMessage = errMsg;
      })

      // 6. Forget Password
      .addCase(forgetPassword.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.successMessage = null;
      })
      .addCase(forgetPassword.fulfilled, (state, action) => {
        state.loading = false;
        const nestedResponse = action.payload?.response as
          | { msg?: string; message?: string }
          | string
          | undefined;
        const apiMsg =
          typeof nestedResponse === 'string' && nestedResponse !== 'Success'
            ? nestedResponse
            : typeof nestedResponse === 'object'
            ? nestedResponse?.msg || nestedResponse?.message
            : undefined;

        state.successMessage =
          apiMsg ||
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
        const nestedResponse = action.payload?.response as
          | { msg?: string; message?: string }
          | string
          | undefined;
        const apiMsg =
          typeof nestedResponse === 'string' && nestedResponse !== 'Success'
            ? nestedResponse
            : typeof nestedResponse === 'object'
            ? nestedResponse?.msg || nestedResponse?.message
            : undefined;

        state.successMessage =
          apiMsg ||
          action.payload?.message ||
          'Username details sent to your registered contact.';
      })
      .addCase(forgetUserName.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Failed to recover username';
      })

      // 8. Fetch States
      .addCase(fetchStates.pending, (state) => {
        state.statesLoading = true;
        state.error = null;
      })
      .addCase(fetchStates.fulfilled, (state, action) => {
        state.statesLoading = false;
        state.states = Array.isArray(action.payload) ? action.payload : [];
      })
      .addCase(fetchStates.rejected, (state, action) => {
        state.statesLoading = false;
        state.error = action.payload || 'Failed to load states';
      })

      // 9. Fetch Districts
      .addCase(fetchDistricts.pending, (state) => {
        state.districtsLoading = true;
        state.error = null;
      })
      .addCase(fetchDistricts.fulfilled, (state, action) => {
        state.districtsLoading = false;
        state.districts = Array.isArray(action.payload) ? action.payload : [];
      })
      .addCase(fetchDistricts.rejected, (state, action) => {
        state.districtsLoading = false;
        state.districts = [];
        state.error = action.payload || 'Failed to load districts';
      })

      // 10. Logout User (/Account/Logout)
      .addCase(logoutUser.pending, (state) => {
        state.loading = true;
      })
      .addCase(logoutUser.fulfilled, (state, action) => {
        resetAuthState(state);
        state.successMessage = action.payload || 'Logged out successfully';
      })
      .addCase(logoutUser.rejected, (state) => {
        resetAuthState(state);
        state.successMessage = 'Logged out successfully';
      });
  },
});

export const {
  logout,
  clearAuthMessages,
  resetDuplicateStatus,
  clearFieldDuplicateStatus,
  clearDistricts,
} = authSlice.actions;
export const clearAuthError = clearAuthMessages;
export default authSlice.reducer;
