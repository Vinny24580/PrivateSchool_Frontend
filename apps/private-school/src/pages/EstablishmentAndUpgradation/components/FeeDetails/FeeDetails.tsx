import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useState,
} from 'react';
import {
  Alert,
  Button,
  Divider,
  Loader,
  NumberInput,
  Stack,
  Table,
  Text,
  TextInput,
  Title,
} from '@mantine/core';
import FormSectionTitle from '../../../../common/components/FormSectionTitle/FormSectionTitle';
import { useAppDispatch, useAppSelector } from '../../../../redux/hooks';
import {
  DEFAULT_FALLBACK_APP_ID,
  fetchForm1SectionDetails,
  removeForm1FeeDetail,
  resetFeeDetailActionStatus,
  saveForm1FeeDetail,
} from '../../../../redux/form1/form1Slice';
import { FeeDetailItem } from '../../../../redux/form1/form1Types';

export interface FeeDetailsRef {
  submitForm: () => Promise<boolean>;
  resetForm: () => void;
}

interface FeeDetailsProps {
  appId?: number;
  headCode?: string;
}

interface FeeDraft {
  className: string;
  stream: string;
  totalStrength: string;
  admissionFeesPerStudent: string;
  annualChargesPerStudent: string;
  tuitionFeesPerStudent: string;
  anyOtherFeesPerStudent: string;
}

type FeeFieldErrors = Partial<Record<keyof FeeDraft, string>>;

const emptyDraft: FeeDraft = {
  className: '',
  stream: '',
  totalStrength: '',
  admissionFeesPerStudent: '',
  annualChargesPerStudent: '',
  tuitionFeesPerStudent: '',
  anyOtherFeesPerStudent: '',
};

const pickFieldCaseInsensitive = (
  obj: Record<string, unknown>,
  ...keys: string[]
): unknown => {
  for (const k of keys) {
    if (k in obj && obj[k] !== undefined && obj[k] !== null) {
      return obj[k];
    }
  }
  const lowerMap = new Map<string, unknown>();
  Object.entries(obj).forEach(([k, v]) => lowerMap.set(k.toLowerCase(), v));
  for (const k of keys) {
    const val = lowerMap.get(k.toLowerCase());
    if (val !== undefined && val !== null) {
      return val;
    }
  }
  return undefined;
};

const mapRawFeeItem = (
  raw: unknown,
  fallbackAppId: number,
  forcedFeeType?: number
): FeeDetailItem | null => {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;

  const idVal = pickFieldCaseInsensitive(
    obj,
    'PSFeeDetailId',
    'psFeeDetailId',
    'feeDetailId',
    'FeeDetailId',
    'id',
    'Id'
  );
  const appIdVal = pickFieldCaseInsensitive(obj, 'AppId', 'appId');
  const classNameVal = pickFieldCaseInsensitive(
    obj,
    'ClassName',
    'className',
    'class',
    'Class'
  );
  const streamVal = pickFieldCaseInsensitive(obj, 'Stream', 'stream');
  const totalStrengthVal = pickFieldCaseInsensitive(
    obj,
    'TotalStrength',
    'totalStrength'
  );
  const admissionFeesVal = pickFieldCaseInsensitive(
    obj,
    'AdmissionFeesPerStudent',
    'admissionFeesPerStudent',
    'admissionFees',
    'AdmissionFees'
  );
  const annualChargesVal = pickFieldCaseInsensitive(
    obj,
    'AnnualChargesPerStudent',
    'annualChargesPerStudent',
    'annualCharges',
    'AnnualCharges'
  );
  const tuitionFeesVal = pickFieldCaseInsensitive(
    obj,
    'TuitionFeesPerStudent',
    'tuitionFeesPerStudent',
    'tuitionFees',
    'TuitionFees'
  );
  const otherFeesVal = pickFieldCaseInsensitive(
    obj,
    'AnyOtherFeesPerStudent',
    'anyOtherFeesPerStudent',
    'otherFees',
    'OtherFees'
  );

  // API returns StudentDetailType (1 = Actual Student, 2 = Proposed Student) & StudentDetailTypeName
  const feeTypeVal =
    forcedFeeType ??
    pickFieldCaseInsensitive(
      obj,
      'StudentDetailType',
      'studentDetailType',
      'FeeType',
      'feeType',
      'Type',
      'type'
    );
  const feeTypeNameVal = pickFieldCaseInsensitive(
    obj,
    'StudentDetailTypeName',
    'studentDetailTypeName'
  );

  let parsedFeeType = Number(feeTypeVal ?? 0);
  if (Number.isNaN(parsedFeeType) || parsedFeeType <= 0) {
    const typeNameStr = String(feeTypeNameVal ?? feeTypeVal ?? '')
      .trim()
      .toLowerCase();
    if (typeNameStr.includes('proposed')) {
      parsedFeeType = 2;
    } else {
      parsedFeeType = 1;
    }
  }

  return {
    psFeeDetailId: Number(idVal ?? 0),
    appId: Number(appIdVal ?? fallbackAppId),
    className:
      classNameVal !== undefined && classNameVal !== null
        ? String(classNameVal)
        : '',
    stream:
      streamVal !== undefined && streamVal !== null ? String(streamVal) : '',
    totalStrength: Number(totalStrengthVal ?? 0),
    admissionFeesPerStudent: Number(admissionFeesVal ?? 0),
    annualChargesPerStudent: Number(annualChargesVal ?? 0),
    tuitionFeesPerStudent: Number(tuitionFeesVal ?? 0),
    anyOtherFeesPerStudent: Number(otherFeesVal ?? 0),
    feeType: parsedFeeType,
  };
};

const parseFeeRowsFromSection = (
  rawSec: unknown,
  fallbackAppId: number
): FeeDetailItem[] => {
  if (!rawSec) return [];

  let target: unknown = rawSec;
  if (target && typeof target === 'object' && !Array.isArray(target)) {
    const tObj = target as Record<string, unknown>;
    if (tObj.response && typeof tObj.response === 'object') {
      target = tObj.response;
    }
  }

  if (Array.isArray(target)) {
    return target
      .map((item) => mapRawFeeItem(item, fallbackAppId))
      .filter((item): item is FeeDetailItem => item !== null);
  }

  if (typeof target === 'object' && target !== null) {
    const obj = target as Record<string, unknown>;

    const actualRaw =
      obj.actualFee ??
      obj.ActualFee ??
      obj.actualFeeList ??
      obj.ActualFeeList ??
      obj.actualFees ??
      obj.ActualFees;
    const proposedRaw =
      obj.proposedFee ??
      obj.ProposedFee ??
      obj.proposedFeeList ??
      obj.ProposedFeeList ??
      obj.proposedFees ??
      obj.ProposedFees;

    if (Array.isArray(actualRaw) || Array.isArray(proposedRaw)) {
      const actualItems = Array.isArray(actualRaw)
        ? actualRaw
            .map((item) => mapRawFeeItem(item, fallbackAppId, 1))
            .filter((item): item is FeeDetailItem => item !== null)
        : [];
      const proposedItems = Array.isArray(proposedRaw)
        ? proposedRaw
            .map((item) => mapRawFeeItem(item, fallbackAppId, 2))
            .filter((item): item is FeeDetailItem => item !== null)
        : [];
      return [...actualItems, ...proposedItems];
    }

    const candidateKeys = [
      'FeeDetailsList',
      'feeDetailsList',
      'FeeDetailList',
      'feeDetailList',
      'FeeDetail',
      'feeDetail',
      'FeeDetails',
      'feeDetails',
      'FeeList',
      'feeList',
      'list',
      'List',
      'data',
      'Data',
    ];

    for (const key of candidateKeys) {
      const val = obj[key];
      if (typeof val === 'string' && val.trim().length > 0) {
        try {
          const parsed = JSON.parse(val);
          if (Array.isArray(parsed)) {
            return parsed
              .map((item) => mapRawFeeItem(item, fallbackAppId))
              .filter((item): item is FeeDetailItem => item !== null);
          }
        } catch {
          // ignore invalid JSON
        }
      } else if (Array.isArray(val)) {
        return val
          .map((item) => mapRawFeeItem(item, fallbackAppId))
          .filter((item): item is FeeDetailItem => item !== null);
      }
    }
  }

  return [];
};

interface FeeTableSectionProps {
  appId: number;
  headCode?: string;
  feeType: 1 | 2; // 1 = Actual, 2 = Proposed
  includeStream: boolean;
  minWidth: number;
  rows: FeeDetailItem[];
  saving: boolean;
  removingId: number | null;
  resetSignal: number;
  onValidationError: (msg: string | null) => void;
  onActionSuccess: (msg: string) => void;
  onActionError: (msg: string) => void;
}

function FeeTableSection({
  appId,
  headCode,
  feeType,
  includeStream,
  minWidth,
  rows,
  saving,
  removingId,
  resetSignal,
  onValidationError,
  onActionSuccess,
  onActionError,
}: FeeTableSectionProps) {
  const dispatch = useAppDispatch();
  const [draft, setDraft] = useState<FeeDraft>(emptyDraft);
  const [errors, setErrors] = useState<FeeFieldErrors>({});

  useEffect(() => {
    setDraft(emptyDraft);
    setErrors({});
  }, [resetSignal]);

  const setField = (key: keyof FeeDraft, value: string) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const updated = { ...prev };
      delete updated[key];
      if (Object.keys(updated).length === 0) {
        onValidationError(null);
      }
      return updated;
    });
  };

  const validate = (): boolean => {
    const nextErrors: FeeFieldErrors = {};

    if (!draft.className || !draft.className.trim()) {
      nextErrors.className = 'Class is required';
    }
    if (includeStream && (!draft.stream || !draft.stream.trim())) {
      nextErrors.stream = 'Stream is required';
    }
    if (
      draft.totalStrength.trim() === '' ||
      Number.isNaN(Number(draft.totalStrength)) ||
      Number(draft.totalStrength) <= 0
    ) {
      nextErrors.totalStrength = 'Total strength is required';
    }
    if (
      draft.admissionFeesPerStudent.trim() === '' ||
      Number.isNaN(Number(draft.admissionFeesPerStudent)) ||
      Number(draft.admissionFeesPerStudent) < 0
    ) {
      nextErrors.admissionFeesPerStudent = 'Admission fees is required';
    }
    if (
      draft.annualChargesPerStudent.trim() === '' ||
      Number.isNaN(Number(draft.annualChargesPerStudent)) ||
      Number(draft.annualChargesPerStudent) < 0
    ) {
      nextErrors.annualChargesPerStudent = 'Annual charges is required';
    }
    if (
      draft.tuitionFeesPerStudent.trim() === '' ||
      Number.isNaN(Number(draft.tuitionFeesPerStudent)) ||
      Number(draft.tuitionFeesPerStudent) < 0
    ) {
      nextErrors.tuitionFeesPerStudent = 'Tuition fees is required';
    }
    if (
      draft.anyOtherFeesPerStudent.trim() === '' ||
      Number.isNaN(Number(draft.anyOtherFeesPerStudent)) ||
      Number(draft.anyOtherFeesPerStudent) < 0
    ) {
      nextErrors.anyOtherFeesPerStudent = 'Any other fees is required';
    }

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      const sectionLabel = feeType === 1 ? 'Actual' : 'Proposed';
      onValidationError(
        `Please fill all mandatory fields in ${sectionLabel} Student Strength and Fee Detail before clicking Add.`
      );
      return false;
    }

    onValidationError(null);
    return true;
  };

  const handleAdd = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();

    if (!validate()) return;

    const resultAction = await dispatch(
      saveForm1FeeDetail({
        headCode,
        payload: {
          appId: Number(appId),
          className: draft.className.trim(),
          stream: includeStream ? draft.stream.trim() : '',
          totalStrength: Number(draft.totalStrength),
          admissionFeesPerStudent: Number(draft.admissionFeesPerStudent),
          annualChargesPerStudent: Number(draft.annualChargesPerStudent),
          tuitionFeesPerStudent: Number(draft.tuitionFeesPerStudent),
          anyOtherFeesPerStudent: Number(draft.anyOtherFeesPerStudent),
          feeType, // 1 for Actual, 2 for Proposed
        },
      })
    );

    if (saveForm1FeeDetail.fulfilled.match(resultAction)) {
      setDraft(emptyDraft);
      setErrors({});
      const sectionLabel = feeType === 1 ? 'Actual' : 'Proposed';
      onActionSuccess(
        resultAction.payload?.message ||
          `${sectionLabel} fee detail added successfully.`
      );
    } else if (saveForm1FeeDetail.rejected.match(resultAction)) {
      onActionError(
        (resultAction.payload as string) || 'Failed to save fee detail.'
      );
    }
  };

  const handleRemove = async (psFeeDetailId: number) => {
    const resultAction = await dispatch(
      removeForm1FeeDetail({
        headCode,
        payload: {
          appId: Number(appId),
          psFeeDetailId,
        },
      })
    );

    if (removeForm1FeeDetail.fulfilled.match(resultAction)) {
      onActionSuccess(
        resultAction.payload?.message || 'Fee detail removed successfully.'
      );
    } else if (removeForm1FeeDetail.rejected.match(resultAction)) {
      onActionError(
        (resultAction.payload as string) || 'Failed to remove fee detail.'
      );
    }
  };

  return (
    <Table.ScrollContainer minWidth={minWidth}>
      <Table verticalSpacing="xs" withTableBorder>
        <Table.Thead>
          <Table.Tr>
            <Table.Th>
              Class{' '}
              <Text component="span" c="red">
                *
              </Text>
            </Table.Th>
            {includeStream && (
              <Table.Th>
                Stream{' '}
                <Text component="span" c="red">
                  *
                </Text>
              </Table.Th>
            )}
            <Table.Th>
              Total Strength{' '}
              <Text component="span" c="red">
                *
              </Text>
            </Table.Th>
            <Table.Th>
              Admission Fees (Per Student){' '}
              <Text component="span" c="red">
                *
              </Text>
            </Table.Th>
            <Table.Th>
              Annual Charges (Per Student){' '}
              <Text component="span" c="red">
                *
              </Text>
            </Table.Th>
            <Table.Th>
              Tuition Fees (Per Student){' '}
              <Text component="span" c="red">
                *
              </Text>
            </Table.Th>
            <Table.Th>
              Any Other Fees (Per Student){' '}
              <Text component="span" c="red">
                *
              </Text>
            </Table.Th>
            <Table.Th w={110}>Action</Table.Th>
          </Table.Tr>
        </Table.Thead>

        <Table.Tbody>
          {/* Fetched rows rendered ABOVE input fields based on feeType (1 = Actual, 2 = Proposed) */}
          {rows.map((item, idx) => (
            <Table.Tr key={item.psFeeDetailId || `${feeType}-${idx}`}>
              <Table.Td>{item.className}</Table.Td>
              {includeStream && <Table.Td>{item.stream || '-'}</Table.Td>}
              <Table.Td>{item.totalStrength}</Table.Td>
              <Table.Td>{item.admissionFeesPerStudent}</Table.Td>
              <Table.Td>{item.annualChargesPerStudent}</Table.Td>
              <Table.Td>{item.tuitionFeesPerStudent}</Table.Td>
              <Table.Td>{item.anyOtherFeesPerStudent}</Table.Td>
              <Table.Td>
                <Button
                  type="button"
                  color="red"
                  variant="light"
                  size="xs"
                  loading={removingId === item.psFeeDetailId}
                  onClick={() => handleRemove(item.psFeeDetailId)}
                >
                  Remove
                </Button>
              </Table.Td>
            </Table.Tr>
          ))}

          {/* Input Entry Row */}
          <Table.Tr>
            <Table.Td style={{ verticalAlign: 'top' }}>
              <TextInput
                placeholder="Class"
                aria-label="Class"
                value={draft.className}
                error={errors.className}
                onChange={(e) => setField('className', e.currentTarget.value)}
              />
            </Table.Td>

            {includeStream && (
              <Table.Td style={{ verticalAlign: 'top' }}>
                <TextInput
                  placeholder="Stream"
                  aria-label="Stream"
                  value={draft.stream}
                  error={errors.stream}
                  onChange={(e) => setField('stream', e.currentTarget.value)}
                />
              </Table.Td>
            )}

            <Table.Td style={{ verticalAlign: 'top' }}>
              <NumberInput
                placeholder="Total Strength"
                aria-label="Total Strength"
                hideControls
                min={1}
                allowDecimal={false}
                value={
                  draft.totalStrength === '' ? '' : Number(draft.totalStrength)
                }
                error={errors.totalStrength}
                onChange={(val) =>
                  setField('totalStrength', val === '' ? '' : String(val))
                }
              />
            </Table.Td>

            <Table.Td style={{ verticalAlign: 'top' }}>
              <NumberInput
                placeholder="Admission Fees"
                aria-label="Admission Fees (Per Student)"
                hideControls
                min={0}
                value={
                  draft.admissionFeesPerStudent === ''
                    ? ''
                    : Number(draft.admissionFeesPerStudent)
                }
                error={errors.admissionFeesPerStudent}
                onChange={(val) =>
                  setField(
                    'admissionFeesPerStudent',
                    val === '' ? '' : String(val)
                  )
                }
              />
            </Table.Td>

            <Table.Td style={{ verticalAlign: 'top' }}>
              <NumberInput
                placeholder="Annual Charges"
                aria-label="Annual Charges (Per Student)"
                hideControls
                min={0}
                value={
                  draft.annualChargesPerStudent === ''
                    ? ''
                    : Number(draft.annualChargesPerStudent)
                }
                error={errors.annualChargesPerStudent}
                onChange={(val) =>
                  setField(
                    'annualChargesPerStudent',
                    val === '' ? '' : String(val)
                  )
                }
              />
            </Table.Td>

            <Table.Td style={{ verticalAlign: 'top' }}>
              <NumberInput
                placeholder="Tuition Fees"
                aria-label="Tuition Fees (Per Student)"
                hideControls
                min={0}
                value={
                  draft.tuitionFeesPerStudent === ''
                    ? ''
                    : Number(draft.tuitionFeesPerStudent)
                }
                error={errors.tuitionFeesPerStudent}
                onChange={(val) =>
                  setField(
                    'tuitionFeesPerStudent',
                    val === '' ? '' : String(val)
                  )
                }
              />
            </Table.Td>

            <Table.Td style={{ verticalAlign: 'top' }}>
              <NumberInput
                placeholder="Any Other Fees"
                aria-label="Any Other Fees (Per Student)"
                hideControls
                min={0}
                value={
                  draft.anyOtherFeesPerStudent === ''
                    ? ''
                    : Number(draft.anyOtherFeesPerStudent)
                }
                error={errors.anyOtherFeesPerStudent}
                onChange={(val) =>
                  setField(
                    'anyOtherFeesPerStudent',
                    val === '' ? '' : String(val)
                  )
                }
              />
            </Table.Td>

            <Table.Td style={{ verticalAlign: 'top' }}>
              <Button
                type="button"
                size="xs"
                loading={saving}
                onClick={handleAdd}
              >
                Add
              </Button>
            </Table.Td>
          </Table.Tr>
        </Table.Tbody>
      </Table>
    </Table.ScrollContainer>
  );
}

/* Step 10 of Form-I: Fee Details */
const FeeDetails = forwardRef<FeeDetailsRef, FeeDetailsProps>(
  ({ appId, headCode }, ref) => {
    const dispatch = useAppDispatch();
    const {
      activeSectionDetails,
      activeSectionHeadCode,
      savedAppId,
      loadingSectionDetails,
      savingFeeDetail,
      removingFeeDetailId,
      feeDetailActionError,
      feeDetailActionSuccess,
    } = useAppSelector((state) => state.form1);

    const [resetSignal, setResetSignal] = useState(0);
    const [localError, setLocalError] = useState<string | null>(null);
    const [localSuccess, setLocalSuccess] = useState<string | null>(null);

    const activeAppId = appId ?? savedAppId ?? DEFAULT_FALLBACK_APP_ID;
    const effectiveHeadCode = headCode || activeSectionHeadCode || 'FeeDetail';

    useEffect(() => {
      if (activeAppId > 0 && effectiveHeadCode) {
        dispatch(
          fetchForm1SectionDetails({
            appId: activeAppId,
            headCode: effectiveHeadCode,
          })
        );
      }
      return () => {
        dispatch(resetFeeDetailActionStatus());
      };
    }, [dispatch, activeAppId, effectiveHeadCode]);

    // Parse directly from activeSectionDetails so StudentDetailType (1 vs 2) is always preserved accurately
    const resolvedFeeRows = useMemo(() => {
      if (
        activeSectionDetails &&
        (!effectiveHeadCode ||
          activeSectionHeadCode?.toLowerCase() ===
            effectiveHeadCode.toLowerCase())
      ) {
        return parseFeeRowsFromSection(activeSectionDetails, activeAppId);
      }
      return [];
    }, [
      activeSectionDetails,
      activeSectionHeadCode,
      effectiveHeadCode,
      activeAppId,
    ]);

    const actualFees = useMemo(
      () => resolvedFeeRows.filter((item) => Number(item.feeType) === 1),
      [resolvedFeeRows]
    );

    const proposedFees = useMemo(
      () => resolvedFeeRows.filter((item) => Number(item.feeType) === 2),
      [resolvedFeeRows]
    );

    const handleValidationError = (msg: string | null) => {
      setLocalError(msg);
      if (msg) {
        setLocalSuccess(null);
      }
    };

    const handleActionSuccess = (msg: string) => {
      setLocalError(null);
      setLocalSuccess(msg);
    };

    const handleActionError = (msg: string) => {
      setLocalSuccess(null);
      setLocalError(msg);
    };

    useImperativeHandle(ref, () => ({
      submitForm: async () => {
        if (resolvedFeeRows.length === 0) {
          setLocalSuccess(null);
          setLocalError(
            'Please add at least one Fee Detail entry before proceeding.'
          );
          return false;
        }
        setLocalError(null);
        return true;
      },
      resetForm: () => {
        setLocalError(null);
        setLocalSuccess(null);
        dispatch(resetFeeDetailActionStatus());
        setResetSignal((prev) => prev + 1);
      },
    }));

    const displayError = localError || feeDetailActionError;
    const displaySuccess = localSuccess || feeDetailActionSuccess;

    return (
      <Stack gap="lg">
        {/* Heading */}
        <Stack gap={2}>
          <Title fz={{ base: 18, lg: 22 }} className="form-step__title">
            Fee Details
          </Title>
          <Text size="sm" c="dimmed">
            Student strength and fee details
          </Text>
        </Stack>

        <Divider />

        {displayError && (
          <Alert
            color="red"
            title="Validation / Error"
            withCloseButton
            onClose={() => {
              setLocalError(null);
              dispatch(resetFeeDetailActionStatus());
            }}
          >
            {displayError}
          </Alert>
        )}

        {displaySuccess && (
          <Alert
            color="green"
            title="Success"
            withCloseButton
            onClose={() => {
              setLocalSuccess(null);
              dispatch(resetFeeDetailActionStatus());
            }}
          >
            {displaySuccess}
          </Alert>
        )}

        {loadingSectionDetails && resolvedFeeRows.length === 0 ? (
          <Loader size="sm" />
        ) : (
          <>
            {/* A. Actual (StudentDetailType / feeType = 1) */}
            <Stack gap="md">
              <FormSectionTitle
                letter="A"
                title="Actual Student Strength and Fee Detail"
              />
              <Text size="sm" c="dimmed">
                Please fill the details and press the Add button
              </Text>
              <FeeTableSection
                appId={activeAppId}
                headCode={effectiveHeadCode}
                feeType={1}
                includeStream={false}
                minWidth={1000}
                rows={actualFees}
                saving={savingFeeDetail}
                removingId={removingFeeDetailId}
                resetSignal={resetSignal}
                onValidationError={handleValidationError}
                onActionSuccess={handleActionSuccess}
                onActionError={handleActionError}
              />
            </Stack>

            {/* B. Proposed (StudentDetailType / feeType = 2) */}
            <Stack gap="md">
              <FormSectionTitle
                letter="B"
                title="Proposed Student Strength and Fee Detail"
              />
              <Text size="sm" c="dimmed">
                Please fill the details and press the Add button
              </Text>
              <FeeTableSection
                appId={activeAppId}
                headCode={effectiveHeadCode}
                feeType={2}
                includeStream={true}
                minWidth={1100}
                rows={proposedFees}
                saving={savingFeeDetail}
                removingId={removingFeeDetailId}
                resetSignal={resetSignal}
                onValidationError={handleValidationError}
                onActionSuccess={handleActionSuccess}
                onActionError={handleActionError}
              />
            </Stack>
          </>
        )}
      </Stack>
    );
  }
);

FeeDetails.displayName = 'FeeDetails';

export default FeeDetails;
