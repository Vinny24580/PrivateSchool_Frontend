import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { apiInstance } from '../../services/api';
import {
  Form1HeadsData,
  Form1State,
  GenericApiResponse,
  MasterDropdownItem,
} from './form1Types';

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

// 1. GET Application Types: /Form1/GetApplicationType
export const fetchApplicationTypes = createAsyncThunk<
  MasterDropdownItem[],
  void,
  { rejectValue: string }
>('form1/fetchApplicationTypes', async (_, { rejectWithValue }) => {
  try {
    const response = await apiInstance.get<
      GenericApiResponse<MasterDropdownItem[]>
    >('/Form1/GetApplicationType');
    if (response.data?.status === false) {
      return rejectWithValue(
        response.data?.message || 'Failed to load application types'
      );
    }
    return Array.isArray(response.data?.response) ? response.data.response : [];
  } catch (error: unknown) {
    return rejectWithValue(
      extractErrorMessage(error, 'Failed to load application types')
    );
  }
});

// 2. GET School Stages: /Form1/GetSchoolStages
export const fetchSchoolStages = createAsyncThunk<
  MasterDropdownItem[],
  void,
  { rejectValue: string }
>('form1/fetchSchoolStages', async (_, { rejectWithValue }) => {
  try {
    const response = await apiInstance.get<
      GenericApiResponse<MasterDropdownItem[]>
    >('/Form1/GetSchoolStages');
    if (response.data?.status === false) {
      return rejectWithValue(
        response.data?.message || 'Failed to load school stages'
      );
    }
    return Array.isArray(response.data?.response) ? response.data.response : [];
  } catch (error: unknown) {
    return rejectWithValue(
      extractErrorMessage(error, 'Failed to load school stages')
    );
  }
});

// 3. GET Grant Authorities: /Form1/GetGrantAuthorities
export const fetchGrantAuthorities = createAsyncThunk<
  MasterDropdownItem[],
  void,
  { rejectValue: string }
>('form1/fetchGrantAuthorities', async (_, { rejectWithValue }) => {
  try {
    const response = await apiInstance.get<
      GenericApiResponse<MasterDropdownItem[]>
    >('/Form1/GetGrantAuthorities');
    if (response.data?.status === false) {
      return rejectWithValue(
        response.data?.message || 'Failed to load grant authorities'
      );
    }
    return Array.isArray(response.data?.response) ? response.data.response : [];
  } catch (error: unknown) {
    return rejectWithValue(
      extractErrorMessage(error, 'Failed to load grant authorities')
    );
  }
});

// 4. GET School Types: /Form1/GetSchoolType
export const fetchSchoolTypes = createAsyncThunk<
  MasterDropdownItem[],
  void,
  { rejectValue: string }
>('form1/fetchSchoolTypes', async (_, { rejectWithValue }) => {
  try {
    const response = await apiInstance.get<
      GenericApiResponse<MasterDropdownItem[]>
    >('/Form1/GetSchoolType');
    if (response.data?.status === false) {
      return rejectWithValue(
        response.data?.message || 'Failed to load school types'
      );
    }
    return Array.isArray(response.data?.response) ? response.data.response : [];
  } catch (error: unknown) {
    return rejectWithValue(
      extractErrorMessage(error, 'Failed to load school types')
    );
  }
});

// 5. GET Affiliating Boards: /Form1/GetAffiliatingBoards
export const fetchAffiliatingBoards = createAsyncThunk<
  MasterDropdownItem[],
  void,
  { rejectValue: string }
>('form1/fetchAffiliatingBoards', async (_, { rejectWithValue }) => {
  try {
    const response = await apiInstance.get<
      GenericApiResponse<MasterDropdownItem[]>
    >('/Form1/GetAffiliatingBoards');
    if (response.data?.status === false) {
      return rejectWithValue(
        response.data?.message || 'Failed to load affiliating boards'
      );
    }
    return Array.isArray(response.data?.response) ? response.data.response : [];
  } catch (error: unknown) {
    return rejectWithValue(
      extractErrorMessage(error, 'Failed to load affiliating boards')
    );
  }
});

// 6. GET Area Types: /Form1/GetAreaType
export const fetchAreaTypes = createAsyncThunk<
  MasterDropdownItem[],
  void,
  { rejectValue: string }
>('form1/fetchAreaTypes', async (_, { rejectWithValue }) => {
  try {
    const response = await apiInstance.get<
      GenericApiResponse<MasterDropdownItem[]>
    >('/Form1/GetAreaType');
    if (response.data?.status === false) {
      return rejectWithValue(
        response.data?.message || 'Failed to load area types'
      );
    }
    return Array.isArray(response.data?.response) ? response.data.response : [];
  } catch (error: unknown) {
    return rejectWithValue(
      extractErrorMessage(error, 'Failed to load area types')
    );
  }
});

// 7. GET Medium of Instruction (MOI): /Form1/GetMOI
export const fetchMOI = createAsyncThunk<
  MasterDropdownItem[],
  void,
  { rejectValue: string }
>('form1/fetchMOI', async (_, { rejectWithValue }) => {
  try {
    const response = await apiInstance.get<
      GenericApiResponse<MasterDropdownItem[]>
    >('/Form1/GetMOI');
    if (response.data?.status === false) {
      return rejectWithValue(response.data?.message || 'Failed to load MOI');
    }
    return Array.isArray(response.data?.response) ? response.data.response : [];
  } catch (error: unknown) {
    return rejectWithValue(extractErrorMessage(error, 'Failed to load MOI'));
  }
});

// 8. GET School Residential / Day: /Form1/GetSchoolResidentialDay
export const fetchSchoolResidentialDay = createAsyncThunk<
  MasterDropdownItem[],
  void,
  { rejectValue: string }
>('form1/fetchSchoolResidentialDay', async (_, { rejectWithValue }) => {
  try {
    const response = await apiInstance.get<
      GenericApiResponse<MasterDropdownItem[]>
    >('/Form1/GetSchoolResidentialDay');
    if (response.data?.status === false) {
      return rejectWithValue(
        response.data?.message || 'Failed to load school residential/day types'
      );
    }
    return Array.isArray(response.data?.response) ? response.data.response : [];
  } catch (error: unknown) {
    return rejectWithValue(
      extractErrorMessage(error, 'Failed to load school residential/day types')
    );
  }
});

// 9. GET Class Range: /Form1/GetClassRange
export const fetchClassRange = createAsyncThunk<
  MasterDropdownItem[],
  void,
  { rejectValue: string }
>('form1/fetchClassRange', async (_, { rejectWithValue }) => {
  try {
    const response = await apiInstance.get<
      GenericApiResponse<MasterDropdownItem[]>
    >('/Form1/GetClassRange');
    if (response.data?.status === false) {
      return rejectWithValue(
        response.data?.message || 'Failed to load class ranges'
      );
    }
    return Array.isArray(response.data?.response) ? response.data.response : [];
  } catch (error: unknown) {
    return rejectWithValue(
      extractErrorMessage(error, 'Failed to load class ranges')
    );
  }
});

// 10. GET Extended Yes/No: /Form1/GetExtendedYesNo
export const fetchExtendedYesNo = createAsyncThunk<
  MasterDropdownItem[],
  void,
  { rejectValue: string }
>('form1/fetchExtendedYesNo', async (_, { rejectWithValue }) => {
  try {
    const response = await apiInstance.get<
      GenericApiResponse<MasterDropdownItem[]>
    >('/Form1/GetExtendedYesNo');
    if (response.data?.status === false) {
      return rejectWithValue(
        response.data?.message || 'Failed to load extended yes/no options'
      );
    }
    return Array.isArray(response.data?.response) ? response.data.response : [];
  } catch (error: unknown) {
    return rejectWithValue(
      extractErrorMessage(error, 'Failed to load extended yes/no options')
    );
  }
});

// 11. GET Form1 Heads: /Form1/GetForm1Heads
// Note: Is API ka response ek object hai: { percentage, lastUpdated, sideBarHeads: [...] }
export const fetchForm1Heads = createAsyncThunk<
  Form1HeadsData | null,
  void,
  { rejectValue: string }
>('form1/fetchForm1Heads', async (_, { rejectWithValue }) => {
  try {
    const response = await apiInstance.get<GenericApiResponse<Form1HeadsData>>(
      '/Form1/GetForm1Heads'
    );
    if (response.data?.status === false) {
      return rejectWithValue(
        response.data?.message || 'Failed to load Form 1 heads'
      );
    }
    const data = response.data?.response;
    if (!data || typeof data !== 'object') {
      return null;
    }
    return {
      percentage: data.percentage ?? 0,
      lastUpdated: data.lastUpdated ?? '',
      sideBarHeads: Array.isArray(data.sideBarHeads) ? data.sideBarHeads : [],
    };
  } catch (error: unknown) {
    return rejectWithValue(
      extractErrorMessage(error, 'Failed to load Form 1 heads')
    );
  }
});

// Fetch All 11 Master APIs in Parallel (with Smart Cache)
export const fetchAllForm1Masters = createAsyncThunk<
  void,
  { forceRefresh?: boolean } | void,
  { state: { form1: Form1State } }
>('form1/fetchAllForm1Masters', async (arg, { dispatch, getState }) => {
  const force = arg && typeof arg === 'object' ? arg.forceRefresh : false;
  const { form1 } = getState();

  const tasks: Promise<unknown>[] = [];

  if (
    force ||
    (form1.applicationTypes.length === 0 && !form1.applicationTypesLoading)
  ) {
    tasks.push(dispatch(fetchApplicationTypes()));
  }
  if (
    force ||
    (form1.schoolStages.length === 0 && !form1.schoolStagesLoading)
  ) {
    tasks.push(dispatch(fetchSchoolStages()));
  }
  if (
    force ||
    (form1.grantAuthorities.length === 0 && !form1.grantAuthoritiesLoading)
  ) {
    tasks.push(dispatch(fetchGrantAuthorities()));
  }
  if (force || (form1.schoolTypes.length === 0 && !form1.schoolTypesLoading)) {
    tasks.push(dispatch(fetchSchoolTypes()));
  }
  if (
    force ||
    (form1.affiliatingBoards.length === 0 && !form1.affiliatingBoardsLoading)
  ) {
    tasks.push(dispatch(fetchAffiliatingBoards()));
  }
  if (force || (form1.areaTypes.length === 0 && !form1.areaTypesLoading)) {
    tasks.push(dispatch(fetchAreaTypes()));
  }
  if (force || (form1.moiList.length === 0 && !form1.moiLoading)) {
    tasks.push(dispatch(fetchMOI()));
  }
  if (
    force ||
    (form1.schoolResidentialDays.length === 0 &&
      !form1.schoolResidentialDaysLoading)
  ) {
    tasks.push(dispatch(fetchSchoolResidentialDay()));
  }
  if (force || (form1.classRanges.length === 0 && !form1.classRangesLoading)) {
    tasks.push(dispatch(fetchClassRange()));
  }
  if (
    force ||
    (form1.extendedYesNo.length === 0 && !form1.extendedYesNoLoading)
  ) {
    tasks.push(dispatch(fetchExtendedYesNo()));
  }
  if (force || (!form1.form1Heads && !form1.form1HeadsLoading)) {
    tasks.push(dispatch(fetchForm1Heads()));
  }

  await Promise.allSettled(tasks);
});

const initialState: Form1State = {
  applicationTypes: [],
  schoolStages: [],
  grantAuthorities: [],
  schoolTypes: [],
  affiliatingBoards: [],
  areaTypes: [],
  moiList: [],
  schoolResidentialDays: [],
  classRanges: [],
  extendedYesNo: [],
  form1Heads: null,

  applicationTypesLoading: false,
  schoolStagesLoading: false,
  grantAuthoritiesLoading: false,
  schoolTypesLoading: false,
  affiliatingBoardsLoading: false,
  areaTypesLoading: false,
  moiLoading: false,
  schoolResidentialDaysLoading: false,
  classRangesLoading: false,
  extendedYesNoLoading: false,
  form1HeadsLoading: false,

  loading: false,
  error: null,
};

const form1Slice = createSlice({
  name: 'form1',
  initialState,
  reducers: {
    clearForm1Error: (state) => {
      state.error = null;
    },
    resetForm1State: () => initialState,
  },
  extraReducers: (builder) => {
    builder
      // 1. Application Types
      .addCase(fetchApplicationTypes.pending, (state) => {
        state.applicationTypesLoading = true;
        state.error = null;
      })
      .addCase(fetchApplicationTypes.fulfilled, (state, action) => {
        state.applicationTypesLoading = false;
        state.applicationTypes = action.payload;
      })
      .addCase(fetchApplicationTypes.rejected, (state, action) => {
        state.applicationTypesLoading = false;
        state.applicationTypes = [];
        state.error = action.payload || 'Failed to load application types';
      })

      // 2. School Stages
      .addCase(fetchSchoolStages.pending, (state) => {
        state.schoolStagesLoading = true;
        state.error = null;
      })
      .addCase(fetchSchoolStages.fulfilled, (state, action) => {
        state.schoolStagesLoading = false;
        state.schoolStages = action.payload;
      })
      .addCase(fetchSchoolStages.rejected, (state, action) => {
        state.schoolStagesLoading = false;
        state.schoolStages = [];
        state.error = action.payload || 'Failed to load school stages';
      })

      // 3. Grant Authorities
      .addCase(fetchGrantAuthorities.pending, (state) => {
        state.grantAuthoritiesLoading = true;
        state.error = null;
      })
      .addCase(fetchGrantAuthorities.fulfilled, (state, action) => {
        state.grantAuthoritiesLoading = false;
        state.grantAuthorities = action.payload;
      })
      .addCase(fetchGrantAuthorities.rejected, (state, action) => {
        state.grantAuthoritiesLoading = false;
        state.grantAuthorities = [];
        state.error = action.payload || 'Failed to load grant authorities';
      })

      // 4. School Types
      .addCase(fetchSchoolTypes.pending, (state) => {
        state.schoolTypesLoading = true;
        state.error = null;
      })
      .addCase(fetchSchoolTypes.fulfilled, (state, action) => {
        state.schoolTypesLoading = false;
        state.schoolTypes = action.payload;
      })
      .addCase(fetchSchoolTypes.rejected, (state, action) => {
        state.schoolTypesLoading = false;
        state.schoolTypes = [];
        state.error = action.payload || 'Failed to load school types';
      })

      // 5. Affiliating Boards
      .addCase(fetchAffiliatingBoards.pending, (state) => {
        state.affiliatingBoardsLoading = true;
        state.error = null;
      })
      .addCase(fetchAffiliatingBoards.fulfilled, (state, action) => {
        state.affiliatingBoardsLoading = false;
        state.affiliatingBoards = action.payload;
      })
      .addCase(fetchAffiliatingBoards.rejected, (state, action) => {
        state.affiliatingBoardsLoading = false;
        state.affiliatingBoards = [];
        state.error = action.payload || 'Failed to load affiliating boards';
      })

      // 6. Area Types
      .addCase(fetchAreaTypes.pending, (state) => {
        state.areaTypesLoading = true;
        state.error = null;
      })
      .addCase(fetchAreaTypes.fulfilled, (state, action) => {
        state.areaTypesLoading = false;
        state.areaTypes = action.payload;
      })
      .addCase(fetchAreaTypes.rejected, (state, action) => {
        state.areaTypesLoading = false;
        state.areaTypes = [];
        state.error = action.payload || 'Failed to load area types';
      })

      // 7. MOI
      .addCase(fetchMOI.pending, (state) => {
        state.moiLoading = true;
        state.error = null;
      })
      .addCase(fetchMOI.fulfilled, (state, action) => {
        state.moiLoading = false;
        state.moiList = action.payload;
      })
      .addCase(fetchMOI.rejected, (state, action) => {
        state.moiLoading = false;
        state.moiList = [];
        state.error = action.payload || 'Failed to load MOI';
      })

      // 8. School Residential Day
      .addCase(fetchSchoolResidentialDay.pending, (state) => {
        state.schoolResidentialDaysLoading = true;
        state.error = null;
      })
      .addCase(fetchSchoolResidentialDay.fulfilled, (state, action) => {
        state.schoolResidentialDaysLoading = false;
        state.schoolResidentialDays = action.payload;
      })
      .addCase(fetchSchoolResidentialDay.rejected, (state, action) => {
        state.schoolResidentialDaysLoading = false;
        state.schoolResidentialDays = [];
        state.error =
          action.payload || 'Failed to load school residential/day types';
      })

      // 9. Class Range
      .addCase(fetchClassRange.pending, (state) => {
        state.classRangesLoading = true;
        state.error = null;
      })
      .addCase(fetchClassRange.fulfilled, (state, action) => {
        state.classRangesLoading = false;
        state.classRanges = action.payload;
      })
      .addCase(fetchClassRange.rejected, (state, action) => {
        state.classRangesLoading = false;
        state.classRanges = [];
        state.error = action.payload || 'Failed to load class ranges';
      })

      // 10. Extended Yes/No
      .addCase(fetchExtendedYesNo.pending, (state) => {
        state.extendedYesNoLoading = true;
        state.error = null;
      })
      .addCase(fetchExtendedYesNo.fulfilled, (state, action) => {
        state.extendedYesNoLoading = false;
        state.extendedYesNo = action.payload;
      })
      .addCase(fetchExtendedYesNo.rejected, (state, action) => {
        state.extendedYesNoLoading = false;
        state.extendedYesNo = [];
        state.error = action.payload || 'Failed to load extended yes/no options';
      })

      // 11. Form1 Heads
      .addCase(fetchForm1Heads.pending, (state) => {
        state.form1HeadsLoading = true;
        state.error = null;
      })
      .addCase(fetchForm1Heads.fulfilled, (state, action) => {
        state.form1HeadsLoading = false;
        state.form1Heads = action.payload;
      })
      .addCase(fetchForm1Heads.rejected, (state, action) => {
        state.form1HeadsLoading = false;
        state.form1Heads = null;
        state.error = action.payload || 'Failed to load Form 1 heads';
      })

      // All Masters Parallel Fetch
      .addCase(fetchAllForm1Masters.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAllForm1Masters.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(fetchAllForm1Masters.rejected, (state) => {
        state.loading = false;
      });
  },
});

export const { clearForm1Error, resetForm1State } = form1Slice.actions;
export default form1Slice.reducer;