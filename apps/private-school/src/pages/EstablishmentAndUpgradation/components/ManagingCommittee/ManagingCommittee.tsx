import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import {
  Alert,
  Divider,
  Loader,
  NumberInput,
  Select,
  SimpleGrid,
  Stack,
  Text,
  Textarea,
  TextInput,
  Title,
} from '@mantine/core';
import { DatePickerInput } from '@mantine/dates';
import { IconAlertCircle, IconCalendar, IconCheck } from '@tabler/icons-react';
import { useAppDispatch, useAppSelector } from '../../../../redux/hooks';
import {
  DEFAULT_FALLBACK_APP_ID,
  fetchForm1SectionDetails,
  resetSaveManagingCommitteeStatus,
  saveForm1ManagingCommittee,
} from '../../../../redux/form1/form1Slice';
import { SaveManagingCommitteePayload } from '../../../../redux/form1/form1Types';
import { yesNoOptions } from '../../data/options';
import './ManagingCommittee.css';

export interface ManagingCommitteeRef {
  submitForm: () => Promise<boolean>;
  resetForm: () => void;
}

interface ManagingCommitteeFormValues {
  name: string;
  schemeOfMgmt: string | null;
  regiNo: string;
  regiDate: Date | string | null;
  regiAuth: string;
  isCompoMgmtComm: string | null;
  noOfMember: number | string;
  isSocityRunningAnywhereElse: string | null;
  detailsSocityRunningAnywhereElse: string;
}

interface ManagingCommitteeProps {
  appId?: number;
  headCode?: string;
  onEligibilityChange?: (isAllowed: boolean, memberCount: number) => void;
}

const INITIAL_VALUES: ManagingCommitteeFormValues = {
  name: '',
  schemeOfMgmt: null,
  regiNo: '',
  regiDate: null,
  regiAuth: '',
  isCompoMgmtComm: null,
  noOfMember: 0,
  isSocityRunningAnywhereElse: null,
  detailsSocityRunningAnywhereElse: '',
};

const isYes = (val: string | null | undefined): boolean =>
  String(val ?? '')
    .trim()
    .toLowerCase() === 'yes';

const isNo = (val: string | null | undefined): boolean =>
  String(val ?? '')
    .trim()
    .toLowerCase() === 'no';

const toYesNoOption = (val: unknown): string | null => {
  const normalized = String(val ?? '')
    .trim()
    .toLowerCase();
  if (
    val === true ||
    val === 1 ||
    normalized === 'true' ||
    normalized === '1' ||
    normalized === 'yes'
  ) {
    return yesNoOptions.find((opt) => opt.toLowerCase() === 'yes') ?? 'Yes';
  }
  if (
    val === false ||
    val === 0 ||
    normalized === 'false' ||
    normalized === '0' ||
    normalized === 'no'
  ) {
    return yesNoOptions.find((opt) => opt.toLowerCase() === 'no') ?? 'No';
  }
  return null;
};

const getField = (obj: Record<string, unknown>, ...keys: string[]): unknown => {
  for (const k of keys) {
    if (k in obj && obj[k] !== undefined && obj[k] !== null) {
      return obj[k];
    }
  }
  const lowerMap = new Map<string, unknown>();
  Object.entries(obj).forEach(([k, v]) => {
    lowerMap.set(k.toLowerCase(), v);
  });
  for (const k of keys) {
    const val = lowerMap.get(k.toLowerCase());
    if (val !== undefined && val !== null) {
      return val;
    }
  }
  return undefined;
};

const parseApiDate = (raw: unknown): Date | null => {
  if (!raw) return null;
  const str = String(raw).trim();
  if (!str) return null;

  const ymdMatch = str.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (ymdMatch) {
    const [, yyyy, mm, dd] = ymdMatch;
    const d = new Date(Number(yyyy), Number(mm) - 1, Number(dd));
    return Number.isNaN(d.getTime()) ? null : d;
  }

  const dmyMatch = str.match(/^(\d{2})[/\-](\d{2})[/\-](\d{4})/);
  if (dmyMatch) {
    const [, dd, mm, yyyy] = dmyMatch;
    const d = new Date(Number(yyyy), Number(mm) - 1, Number(dd));
    return Number.isNaN(d.getTime()) ? null : d;
  }

  const parsed = new Date(str);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
};

const formatDateToApi = (dateVal: Date | string | null): string => {
  if (!dateVal) return '';
  if (dateVal instanceof Date && !Number.isNaN(dateVal.getTime())) {
    const year = dateVal.getFullYear();
    const month = String(dateVal.getMonth() + 1).padStart(2, '0');
    const day = String(dateVal.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
  if (typeof dateVal === 'string') {
    return dateVal.split('T')[0];
  }
  return '';
};

const extractSectionObject = (raw: unknown): Record<string, unknown> | null => {
  if (!raw) return null;
  if (Array.isArray(raw)) {
    const first = raw[0];
    return first && typeof first === 'object'
      ? (first as Record<string, unknown>)
      : null;
  }
  if (typeof raw === 'object') {
    const obj = raw as Record<string, unknown>;
    if (obj.response && typeof obj.response === 'object') {
      return extractSectionObject(obj.response);
    }
    if (obj.data && typeof obj.data === 'object') {
      return extractSectionObject(obj.data);
    }
    return obj;
  }
  return null;
};

/* Step 2 of Form-I: Managing Committee */
export const ManagingCommittee = forwardRef<
  ManagingCommitteeRef,
  ManagingCommitteeProps
>(({ appId: propAppId, headCode: propHeadCode, onEligibilityChange }, ref) => {
  const dispatch = useAppDispatch();
  const alertRef = useRef<HTMLDivElement | null>(null);
  const {
    savedAppId,
    form1Heads,
    activeSectionHeadCode,
    activeSectionDetails,
    loadingSectionDetails,
    saveManagingCommitteeError,
    saveManagingCommitteeSuccess,
  } = useAppSelector((state) => state.form1);

  const [values, setValues] =
    useState<ManagingCommitteeFormValues>(INITIAL_VALUES);
  const [errors, setErrors] = useState<
    Partial<Record<keyof ManagingCommitteeFormValues, string>>
  >({});
  const [localError, setLocalError] = useState<string | null>(null);
  const [localSuccessMsg, setLocalSuccessMsg] = useState<string | null>(null);

  const managingHead = form1Heads?.sideBarHeads?.find((h) => {
    const code = (h.headCode || '').toLowerCase();
    const title = (h.headTitle || '').toLowerCase();
    return (
      code.includes('manag') ||
      code.includes('mc') ||
      title.includes('managing committee') ||
      title.includes('managing')
    );
  });

  const resolvedHeadCode =
    propHeadCode || managingHead?.headCode || 'MANAGING_COMMITTEE';

  const resolvedAppId = (() => {
    if (managingHead?.appId !== null && Number(managingHead?.appId) > 0) {
      return Number(managingHead?.appId);
    }
    const headWithId = form1Heads?.sideBarHeads?.find(
      (h) => h.appId !== null && Number(h.appId) > 0
    );
    if (headWithId) return Number(headWithId.appId);
    if (propAppId && propAppId > 0) return propAppId;
    if (savedAppId && savedAppId > 0) return savedAppId;
    return DEFAULT_FALLBACK_APP_ID;
  })();

  // Scroll alert banner into view whenever success or error appears
  useEffect(() => {
    if (
      localError ||
      saveManagingCommitteeError ||
      localSuccessMsg ||
      saveManagingCommitteeSuccess
    ) {
      requestAnimationFrame(() => {
        alertRef.current?.scrollIntoView({
          behavior: 'smooth',
          block: 'center',
        });
      });
    }
  }, [
    localError,
    saveManagingCommitteeError,
    localSuccessMsg,
    saveManagingCommitteeSuccess,
  ]);

  useEffect(() => {
    if (resolvedAppId > 0 && resolvedHeadCode) {
      dispatch(
        fetchForm1SectionDetails({
          appId: resolvedAppId,
          headCode: resolvedHeadCode,
        })
      );
    }
  }, [dispatch, resolvedAppId, resolvedHeadCode]);

  useEffect(() => {
    if (activeSectionHeadCode && activeSectionHeadCode !== resolvedHeadCode) {
      return;
    }

    const data = extractSectionObject(activeSectionDetails);
    if (!data) {
      return;
    }

    const rawName = getField(data, 'Name', 'name', 'SchoolName', 'schoolName');
    const rawSchemeOfMgmt = getField(data, 'SchemeOfMgmt', 'schemeOfMgmt');
    const rawRegiNo = getField(data, 'RegiNo', 'regiNo');
    const rawRegiAuth = getField(data, 'RegiAuth', 'regiAuth');
    const rawRegiDate = getField(data, 'RegiDate', 'regiDate');
    const rawIsCompoMgmtComm = getField(
      data,
      'IsCompoMgmtComm',
      'isCompoMgmtComm'
    );
    const rawNoOfMember = getField(data, 'NoOfMember', 'noOfMember');
    const rawIsSocityRunning = getField(
      data,
      'IsSocityRunningAnywhereElse',
      'isSocityRunningAnywhereElse'
    );
    const rawDetailsSocityRunning = getField(
      data,
      'DetailsSocityRunningAnywhereElse',
      'detailsSocityRunningAnywhereElse'
    );

    const hasRelevantField =
      rawName !== undefined ||
      rawSchemeOfMgmt !== undefined ||
      rawRegiNo !== undefined ||
      rawRegiAuth !== undefined ||
      rawRegiDate !== undefined ||
      rawIsCompoMgmtComm !== undefined ||
      rawNoOfMember !== undefined ||
      rawIsSocityRunning !== undefined;

    if (!hasRelevantField) {
      return;
    }

    const compoMgmtComm = toYesNoOption(rawIsCompoMgmtComm);
    const runningElsewhere = toYesNoOption(rawIsSocityRunning);

    const resolvedNoOfMember = isYes(compoMgmtComm)
      ? typeof rawNoOfMember === 'number'
        ? rawNoOfMember
        : Number(rawNoOfMember ?? 0)
      : 0;

    const resolvedRunningDetails = isYes(runningElsewhere)
      ? rawDetailsSocityRunning &&
        String(rawDetailsSocityRunning).toUpperCase() !== 'NA'
        ? String(rawDetailsSocityRunning)
        : ''
      : isNo(runningElsewhere)
      ? 'NA'
      : '';

    setValues({
      name: rawName !== undefined ? String(rawName) : '',
      schemeOfMgmt: toYesNoOption(rawSchemeOfMgmt),
      regiNo: rawRegiNo !== undefined ? String(rawRegiNo) : '',
      regiDate: parseApiDate(rawRegiDate),
      regiAuth: rawRegiAuth !== undefined ? String(rawRegiAuth) : '',
      isCompoMgmtComm: compoMgmtComm,
      noOfMember: resolvedNoOfMember,
      isSocityRunningAnywhereElse: runningElsewhere,
      detailsSocityRunningAnywhereElse: resolvedRunningDetails,
    });

    const isAllowed = isYes(compoMgmtComm) && Number(resolvedNoOfMember) > 0;
    onEligibilityChange?.(
      isAllowed,
      isAllowed ? Number(resolvedNoOfMember) : 0
    );

    setErrors({});
  }, [
    activeSectionDetails,
    activeSectionHeadCode,
    resolvedHeadCode,
    onEligibilityChange,
  ]);

  useEffect(() => {
    return () => {
      dispatch(resetSaveManagingCommitteeStatus());
    };
  }, [dispatch]);

  const updateField = <K extends keyof ManagingCommitteeFormValues>(
    field: K,
    value: ManagingCommitteeFormValues[K]
  ) => {
    setValues((prev) => {
      const updated = { ...prev, [field]: value };

      if (field === 'isCompoMgmtComm') {
        const strVal = value as string | null;
        if (isNo(strVal)) {
          updated.noOfMember = 0;
        } else if (isYes(strVal) && isNo(prev.isCompoMgmtComm)) {
          updated.noOfMember = '';
        }
      }

      if (field === 'isSocityRunningAnywhereElse') {
        const strVal = value as string | null;
        if (isNo(strVal)) {
          updated.detailsSocityRunningAnywhereElse = 'NA';
        } else if (isYes(strVal)) {
          updated.detailsSocityRunningAnywhereElse =
            prev.detailsSocityRunningAnywhereElse.trim().toUpperCase() === 'NA'
              ? ''
              : prev.detailsSocityRunningAnywhereElse;
        } else {
          updated.detailsSocityRunningAnywhereElse = '';
        }
      }

      return updated;
    });

    if (localError) {
      setLocalError(null);
    }
    if (localSuccessMsg) {
      setLocalSuccessMsg(null);
    }
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (field === 'isCompoMgmtComm' && errors.noOfMember) {
      setErrors((prev) => ({ ...prev, noOfMember: undefined }));
    }
    if (
      field === 'isSocityRunningAnywhereElse' &&
      errors.detailsSocityRunningAnywhereElse
    ) {
      setErrors((prev) => ({
        ...prev,
        detailsSocityRunningAnywhereElse: undefined,
      }));
    }
  };

  const validate = (): boolean => {
    const nextErrors: Partial<
      Record<keyof ManagingCommitteeFormValues, string>
    > = {};

    if (!values.name.trim()) {
      nextErrors.name = 'School Name is required';
    }
    if (!values.schemeOfMgmt) {
      nextErrors.schemeOfMgmt = 'Please select Scheme of management';
    }
    if (!values.regiDate) {
      nextErrors.regiDate = 'Registration Date is required';
    }
    if (!values.isCompoMgmtComm) {
      nextErrors.isCompoMgmtComm =
        'Please select Composition of Managing Committee';
    }
    if (isYes(values.isCompoMgmtComm)) {
      const memberCount = Number(values.noOfMember);
      if (
        values.noOfMember === '' ||
        values.noOfMember === null ||
        Number.isNaN(memberCount) ||
        memberCount <= 0
      ) {
        nextErrors.noOfMember = 'Number of members must be greater than 0';
      }
    }
    if (!values.isSocityRunningAnywhereElse) {
      nextErrors.isSocityRunningAnywhereElse = 'Please select an option';
    }
    if (isYes(values.isSocityRunningAnywhereElse)) {
      const detailsTrimmed = values.detailsSocityRunningAnywhereElse.trim();
      if (!detailsTrimmed || detailsTrimmed.toUpperCase() === 'NA') {
        nextErrors.detailsSocityRunningAnywhereElse =
          'Please provide details of society/trust running elsewhere';
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const submitForm = async (): Promise<boolean> => {
    setLocalError(null);
    setLocalSuccessMsg(null);
    dispatch(resetSaveManagingCommitteeStatus());

    if (!validate()) {
      setLocalError(
        'Please fill all mandatory fields correctly before proceeding.'
      );
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return false;
    }

    const isCompoYes = isYes(values.isCompoMgmtComm);
    const isRunningElsewhereYes = isYes(values.isSocityRunningAnywhereElse);

    const payload: SaveManagingCommitteePayload = {
      appId: resolvedAppId,
      name: values.name.trim(),
      schemeOfMgmt: isYes(values.schemeOfMgmt),
      regiNo: values.regiNo.trim(),
      regiAuth: values.regiAuth.trim(),
      regiDate: formatDateToApi(values.regiDate),
      isCompoMgmtComm: isCompoYes,
      noOfMember: isCompoYes ? Number(values.noOfMember) || 0 : 0,
      isSocityRunningAnywhereElse: isRunningElsewhereYes,
      detailsSocityRunningAnywhereElse: isRunningElsewhereYes
        ? values.detailsSocityRunningAnywhereElse.trim()
        : 'NA',
    };

    const result = await dispatch(saveForm1ManagingCommittee(payload));

    if (saveForm1ManagingCommittee.fulfilled.match(result)) {
      const responseObj = result.payload as Record<string, unknown> | undefined;

      if (
        responseObj &&
        typeof responseObj === 'object' &&
        responseObj.status === false
      ) {
        setLocalError(
          String(
            responseObj.message ||
              responseObj.error ||
              'Failed to save Managing Committee.'
          )
        );
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return false;
      }

      const isAllowed = isCompoYes && payload.noOfMember > 0;
      onEligibilityChange?.(isAllowed, isAllowed ? payload.noOfMember : 0);

      const apiSuccessText = String(
        responseObj?.message ||
          responseObj?.response ||
          saveManagingCommitteeSuccess ||
          'Managing Committee details saved successfully!'
      );
      setLocalSuccessMsg(apiSuccessText);
      window.scrollTo({ top: 0, behavior: 'smooth' });

      if (resolvedAppId > 0 && resolvedHeadCode) {
        dispatch(
          fetchForm1SectionDetails({
            appId: resolvedAppId,
            headCode: resolvedHeadCode,
          })
        );
      }

      // Pause briefly so the user sees the green success message before moving to the next page
      await new Promise((resolve) => setTimeout(resolve, 900));
      return true;
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
    return false;
  };

  const resetForm = () => {
    setValues(INITIAL_VALUES);
    setErrors({});
    setLocalError(null);
    setLocalSuccessMsg(null);
    onEligibilityChange?.(false, 0);
    dispatch(resetSaveManagingCommitteeStatus());
  };

  useImperativeHandle(ref, () => ({
    submitForm,
    resetForm,
  }));

  const activeErrorMessage = localError || saveManagingCommitteeError;
  const activeSuccessMessage = localSuccessMsg || saveManagingCommitteeSuccess;
  const isMemberInputDisabled = !isYes(values.isCompoMgmtComm);
  const isDetailsTextareaDisabled = !isYes(values.isSocityRunningAnywhereElse);

  return (
    <Stack gap="lg">
      {/* Heading */}
      <Stack gap={2}>
        <Title fz={{ base: 18, lg: 22 }} className="form-step__title">
          Managing Committee
        </Title>
        <Text size="sm" c="dimmed">
          Details of Authority to run the school (Refer to Rule-29)
        </Text>
      </Stack>

      {loadingSectionDetails && (
        <Alert color="blue" icon={<Loader size={16} />}>
          Loading saved Managing Committee details...
        </Alert>
      )}

      {(activeErrorMessage || activeSuccessMessage) && (
        <div ref={alertRef}>
          {activeErrorMessage && (
            <Alert
              icon={<IconAlertCircle size={16} />}
              color="red"
              title={activeErrorMessage}
              withCloseButton
              onClose={() => {
                setLocalError(null);
                dispatch(resetSaveManagingCommitteeStatus());
              }}
            />
          )}

          {activeSuccessMessage && !activeErrorMessage && (
            <Alert
              icon={<IconCheck size={16} />}
              color="green"
              title="Success"
              withCloseButton
              onClose={() => {
                setLocalSuccessMsg(null);
                dispatch(resetSaveManagingCommitteeStatus());
              }}
            >
              {activeSuccessMessage}
            </Alert>
          )}
        </div>
      )}

      <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="sm">
        <TextInput
          label="School Name"
          placeholder="School Name"
          value={values.name}
          onChange={(e) => updateField('name', e.currentTarget.value)}
          error={errors.name}
          withAsterisk
        />
      </SimpleGrid>

      <Stack gap={6}>
        <Title fz={{ base: 16, lg: 18 }} className="form-step__title">
          Registration Details
        </Title>
        <Divider />
      </Stack>

      <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="sm">
        <Select
          label="Scheme of management (Under Rule-31)"
          placeholder="Select scheme"
          data={yesNoOptions}
          value={values.schemeOfMgmt}
          onChange={(val) => updateField('schemeOfMgmt', val)}
          error={errors.schemeOfMgmt}
          withAsterisk
        />
        <TextInput
          label="Registration No."
          placeholder="Registration No."
          value={values.regiNo}
          onChange={(e) => updateField('regiNo', e.currentTarget.value)}
          error={errors.regiNo}
        />
        <DatePickerInput
          label="Registration Date"
          placeholder="Select Date"
          valueFormat="DD/MM/YYYY"
          rightSection={<IconCalendar size={16} />}
          value={values.regiDate}
          onChange={(val) => updateField('regiDate', val)}
          error={errors.regiDate}
          maxDate={new Date()}
          withAsterisk
        />
        <TextInput
          label="Registration Authority"
          placeholder="Registration Authority"
          value={values.regiAuth}
          onChange={(e) => updateField('regiAuth', e.currentTarget.value)}
          error={errors.regiAuth}
        />
        <Select
          label="Composition of Managing Committee"
          placeholder="Select"
          data={yesNoOptions}
          value={values.isCompoMgmtComm}
          onChange={(val) => updateField('isCompoMgmtComm', val)}
          error={errors.isCompoMgmtComm}
          withAsterisk
        />
        <NumberInput
          label="Number of members of managing committee"
          min={0}
          allowDecimal={false}
          value={values.noOfMember}
          onChange={(val) => updateField('noOfMember', val)}
          disabled={isMemberInputDisabled}
          error={errors.noOfMember}
          withAsterisk={isYes(values.isCompoMgmtComm)}
        />
        <Select
          label="Whether Individual/Society/Trust is running anywhere else?"
          placeholder="Select"
          data={yesNoOptions}
          value={values.isSocityRunningAnywhereElse}
          onChange={(val) => updateField('isSocityRunningAnywhereElse', val)}
          error={errors.isSocityRunningAnywhereElse}
          withAsterisk
        />
      </SimpleGrid>

      <Textarea
        label="if yes, please give datails"
        placeholder="Type here"
        value={values.detailsSocityRunningAnywhereElse}
        onChange={(e) =>
          updateField('detailsSocityRunningAnywhereElse', e.currentTarget.value)
        }
        disabled={isDetailsTextareaDisabled}
        withAsterisk={isYes(values.isSocityRunningAnywhereElse)}
        error={errors.detailsSocityRunningAnywhereElse}
      />
    </Stack>
  );
});

ManagingCommittee.displayName = 'ManagingCommittee';

export default ManagingCommittee;
