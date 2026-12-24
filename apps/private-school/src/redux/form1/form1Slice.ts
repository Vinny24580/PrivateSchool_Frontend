import {
  createAsyncThunk,
  createSlice,
  PayloadAction,
  ThunkDispatch,
  UnknownAction,
} from '@reduxjs/toolkit';
import {
  FetchForm1MasterParams,
  FetchSectionDetailsParams,
  Form1HeadsData,
  Form1MasterData,
  Form1MasterKey,
  Form1State,
  GenericApiResponse,
  MasterDropdownItem,
  SaveGeneralDetailsPayload,
} from './form1Types';
import { apiInstance } from '../api';

const MASTER_ENDPOINTS: Record<Form1MasterKey, string> = {
  applicationTypes: '/Form1/GetApplicationType',
  schoolStages: '/Form1/GetSchoolStages',
  grantAuthorities: '/Form1/GetGrantAuthorities',
  schoolTypes: '/Form1/GetSchoolType',
  affiliatingBoards: '/Form1/GetAffiliatingBoards',
  areaTypes: '/Form1/GetAreaType',
  moiList: '/Form1/GetMOI',
  schoolResidentialDays: '/Form1/GetSchoolResidentialDay',
  classRanges: '/Form1/GetClassRange',
  extendedYesNo: '/Form1/GetExtendedYesNo',
  ownerTypes: '/Form1/GetOwnerType',
  form1Heads: '/Form1/GetForm1Heads',
};

const ALL_MASTER_KEYS = Object.keys(MASTER_ENDPOINTS) as Form1MasterKey[];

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

interface SetSingleMasterPayload<K extends Form1MasterKey = Form1MasterKey> {
  key: K;
  data: Form1MasterData[K];
}

export const fetchForm1Master = createAsyncThunk<
  void,
  FetchForm1MasterParams | Form1MasterKey | Form1MasterKey[] | void,
  { state: { form1: Form1State }; rejectValue: string }
>(
  'form1/fetchForm1Master',
  async (arg, { dispatch, getState, rejectWithValue }) => {
    const { form1 } = getState();

    let targetKeys: Form1MasterKey[] = ALL_MASTER_KEYS;
    let forceRefresh = false;

    if (typeof arg === 'string') {
      targetKeys = [arg];
    } else if (Array.isArray(arg)) {
      targetKeys = arg;
    } else if (arg && typeof arg === 'object') {
      forceRefresh = Boolean(arg.forceRefresh);
      if (arg.keys) {
        targetKeys = Array.isArray(arg.keys) ? arg.keys : [arg.keys];
      }
    }

    const keysToFetch = targetKeys.filter((key) => {
      if (form1.loadingByKey[key]) return false;
      if (forceRefresh) return true;

      if (key === 'form1Heads') {
        return form1.form1Heads === null;
      }
      return form1[key].length === 0;
    });

    if (keysToFetch.length === 0) {
      return;
    }

    dispatch(setKeysLoading({ keys: keysToFetch, isLoading: true }));

    const errors: string[] = [];

    await Promise.allSettled(
      keysToFetch.map(async (key) => {
        try {
          const endpoint = MASTER_ENDPOINTS[key];
          const response = await apiInstance.get<GenericApiResponse<unknown>>(
            endpoint
          );

          if (response.data?.status === false) {
            throw new Error(response.data?.message || `Failed to load ${key}`);
          }

          const rawData = response.data?.response;

          if (key === 'form1Heads') {
            const heads = rawData as Form1HeadsData | null;
            const sideBarHeads = Array.isArray(heads?.sideBarHeads)
              ? heads.sideBarHeads
              : [];

            const formattedHeads: Form1HeadsData | null =
              heads && typeof heads === 'object'
                ? {
                    percentage: heads.percentage ?? 0,
                    lastUpdated: heads.lastUpdated ?? '',
                    sideBarHeads,
                  }
                : null;

            dispatch(
              setSingleMasterData({ key: 'form1Heads', data: formattedHeads })
            );

            // Sync savedAppId from form1Heads sideBarHeads if available
            const headWithAppId = sideBarHeads.find(
              (h) => h.appId !== null && Number(h.appId) > 0
            );
            if (headWithAppId) {
              dispatch(setSavedAppId(Number(headWithAppId.appId)));
            }
          } else {
            const list = Array.isArray(rawData)
              ? (rawData as MasterDropdownItem[])
              : [];
            dispatch(setSingleMasterData({ key, data: list }));
          }
        } catch (err) {
          errors.push(extractErrorMessage(err, `Failed to load ${key}`));
        } finally {
          dispatch(setKeysLoading({ keys: [key], isLoading: false }));
        }
      })
    );

    if (errors.length > 0) {
      return rejectWithValue(errors[0]);
    }

    return;
  }
);

// GET /Form1/GetForm1SectionDetails?AppId=26464&headCode=XYZ
export const fetchForm1SectionDetails = createAsyncThunk<
  { headCode: string; data: unknown },
  FetchSectionDetailsParams,
  { rejectValue: string }
>(
  'form1/fetchForm1SectionDetails',
  async ({ appId, headCode }, { rejectWithValue }) => {
    try {
      const response = await apiInstance.get<GenericApiResponse<unknown>>(
        '/Form1/GetForm1SectionDetails',
        {
          params: {
            AppId: appId,
            headCode: headCode,
          },
        }
      );

      if (response.data?.status === false) {
        return rejectWithValue(
          response.data?.message ||
            `Failed to fetch section details for ${headCode}`
        );
      }

      return {
        headCode,
        data: response.data?.response ?? null,
      };
    } catch (err) {
      return rejectWithValue(
        extractErrorMessage(
          err,
          `Failed to fetch section details for ${headCode}`
        )
      );
    }
  }
);

export const saveForm1GeneralDetails = createAsyncThunk<
  { message: string; appId: number },
  SaveGeneralDetailsPayload,
  {
    state: { form1: Form1State };
    dispatch: ThunkDispatch<{ form1: Form1State }, unknown, UnknownAction>;
    rejectValue: string;
  }
>(
  'form1/saveGeneralDetails',
  async (payload, { dispatch, rejectWithValue }) => {
    try {
      const response = await apiInstance.post<
        GenericApiResponse<{ appId?: number; id?: number } | number | null>
      >('/Form1/SaveGeneralDetails', payload);

      if (response.data?.status === false) {
        return rejectWithValue(
          response.data?.message || 'Failed to save General Details'
        );
      }

      const resData = response.data?.response;
      let extractedId = 0;

      if (typeof resData === 'number') {
        extractedId = resData;
      } else if (
        typeof resData === 'string' &&
        !Number.isNaN(Number(resData))
      ) {
        extractedId = Number(resData);
      } else if (typeof resData === 'object' && resData !== null) {
        extractedId = Number(resData.appId ?? resData.id ?? 0);
      }

      const finalAppId = extractedId > 0 ? extractedId : payload.appId;

      if (!finalAppId || finalAppId <= 0) {
        return rejectWithValue(
          'Application ID was not returned from the server. Please try again.'
        );
      }

      dispatch(fetchForm1Master({ keys: 'form1Heads', forceRefresh: true }));

      return {
        message:
          response.data?.message || 'General Details saved successfully.',
        appId: finalAppId,
      };
    } catch (err) {
      return rejectWithValue(
        extractErrorMessage(err, 'Failed to save General Details')
      );
    }
  }
);

const initialLoadingByKey: Record<Form1MasterKey, boolean> = {
  applicationTypes: false,
  schoolStages: false,
  grantAuthorities: false,
  schoolTypes: false,
  affiliatingBoards: false,
  areaTypes: false,
  moiList: false,
  schoolResidentialDays: false,
  classRanges: false,
  extendedYesNo: false,
  ownerTypes: false,
  form1Heads: false,
};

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
  ownerTypes: [],
  form1Heads: null,

  loadingByKey: { ...initialLoadingByKey },
  loading: false,
  error: null,

  savingGeneralDetails: false,
  saveGeneralDetailsError: null,
  saveGeneralDetailsSuccess: null,
  savedAppId: null,

  activeSectionHeadCode: null,
  activeSectionDetails: null,
  loadingSectionDetails: false,
  sectionDetailsError: null,
};

const form1Slice = createSlice({
  name: 'form1',
  initialState,
  reducers: {
    setSingleMasterData: (
      state,
      action: PayloadAction<SetSingleMasterPayload>
    ) => {
      const { key, data } = action.payload;
      (state[key] as Form1MasterData[typeof key]) = data;
    },
    setKeysLoading: (
      state,
      action: PayloadAction<{ keys: Form1MasterKey[]; isLoading: boolean }>
    ) => {
      const { keys, isLoading } = action.payload;
      keys.forEach((key) => {
        state.loadingByKey[key] = isLoading;
      });
    },
    setSavedAppId: (state, action: PayloadAction<number | null>) => {
      state.savedAppId = action.payload;
    },
    clearActiveSectionDetails: (state) => {
      state.activeSectionHeadCode = null;
      state.activeSectionDetails = null;
      state.sectionDetailsError = null;
      state.loadingSectionDetails = false;
    },
    clearForm1Error: (state) => {
      state.error = null;
    },
    resetSaveGeneralDetailsStatus: (state) => {
      state.saveGeneralDetailsError = null;
      state.saveGeneralDetailsSuccess = null;
    },
    resetForm1State: () => initialState,
  },
  extraReducers: (builder) => {
    builder
      // Fetch Master Data
      .addCase(fetchForm1Master.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchForm1Master.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(fetchForm1Master.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Failed to load Form 1 master data';
      })

      // Fetch Active Tab Section Details
      .addCase(fetchForm1SectionDetails.pending, (state, action) => {
        state.loadingSectionDetails = true;
        state.sectionDetailsError = null;
        state.activeSectionHeadCode = action.meta.arg.headCode;
        state.activeSectionDetails = null;
      })
      .addCase(fetchForm1SectionDetails.fulfilled, (state, action) => {
        state.loadingSectionDetails = false;
        state.activeSectionHeadCode = action.payload.headCode;
        state.activeSectionDetails = action.payload.data;
      })
      .addCase(fetchForm1SectionDetails.rejected, (state, action) => {
        state.loadingSectionDetails = false;
        state.sectionDetailsError =
          action.payload || 'Failed to load section details';
      })

      // Save General Details
      .addCase(saveForm1GeneralDetails.pending, (state) => {
        state.savingGeneralDetails = true;
        state.saveGeneralDetailsError = null;
        state.saveGeneralDetailsSuccess = null;
      })
      .addCase(saveForm1GeneralDetails.fulfilled, (state, action) => {
        state.savingGeneralDetails = false;
        state.saveGeneralDetailsSuccess = action.payload.message;
        state.savedAppId = action.payload.appId;
      })
      .addCase(saveForm1GeneralDetails.rejected, (state, action) => {
        state.savingGeneralDetails = false;
        state.saveGeneralDetailsError =
          action.payload || 'Failed to save General Details';
      });
  },
});

export const {
  setSingleMasterData,
  setKeysLoading,
  setSavedAppId,
  clearActiveSectionDetails,
  clearForm1Error,
  resetSaveGeneralDetailsStatus,
  resetForm1State,
} = form1Slice.actions;

export default form1Slice.reducer;