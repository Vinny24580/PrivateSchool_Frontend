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
  NumberInput,
  Select,
  Stack,
  Table,
  Text,
  TextInput,
  Title,
} from '@mantine/core';
import { DatePickerInput } from '@mantine/dates';
import FormSectionTitle from '../../../../common/components/FormSectionTitle/FormSectionTitle';
import { useAppDispatch, useAppSelector } from '../../../../redux/hooks';
import {
  DEFAULT_FALLBACK_APP_ID,
  fetchForm1Master,
  fetchForm1SectionDetails,
  removeForm1StaffDetail,
  resetStaffDetailActionStatus,
  saveForm1StaffDetails,
} from '../../../../redux/form1/form1Slice';
import { StaffDetailItem } from '../../../../redux/form1/form1Types';
import { GenderData, toSelectOptions } from '../../data/options';

export interface StaffDetailsProps {
  appId?: number;
  headCode?: string;
}

export interface StaffDetailsRef {
  submitForm: () => Promise<boolean>;
  resetForm: () => void;
}

interface StaffDraft {
  staffName: string;
  dateOfBirth: Date | string | null;
  gender: string;
  qualification: string;
  designation: string;
  subject: string;
  salary: number | string;
}

type StaffDraftErrors = Partial<Record<keyof StaffDraft, string>>;

const EMPTY_DRAFT: StaffDraft = {
  staffName: '',
  dateOfBirth: null,
  gender: '',
  qualification: '',
  designation: '',
  subject: '',
  salary: '',
};

const getGenderLabel = (genderId: number | string): string => {
  const found = GenderData.find((g) => Number(g.id) === Number(genderId));
  return found ? found.name : String(genderId || '-');
};

const formatDisplayDate = (rawDate: string): string => {
  if (!rawDate) return '-';
  if (/^\d{2}\/\d{2}\/\d{4}$/.test(rawDate)) return rawDate;
  const parsed = new Date(rawDate);
  if (Number.isNaN(parsed.getTime())) return rawDate;
  const dd = String(parsed.getDate()).padStart(2, '0');
  const mm = String(parsed.getMonth() + 1).padStart(2, '0');
  const yyyy = parsed.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
};

const formatApiDate = (val: Date | string | null): string => {
  if (!val) return '';
  if (val instanceof Date && !Number.isNaN(val.getTime())) {
    const yyyy = val.getFullYear();
    const mm = String(val.getMonth() + 1).padStart(2, '0');
    const dd = String(val.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  }
  return String(val);
};

// Strictly determine staffType: 1 = Actual Staff, 2 = Proposed Staff
const resolveStrictStaffType = (
  item: Record<string, unknown>,
  fallbackType = 1
): number => {
  const numericType = Number(item.Type ?? item.type);
  if (!Number.isNaN(numericType) && numericType > 0) {
    return numericType;
  }

  const rawStaffType = item.StaffType ?? item.staffType;
  const numericStaffType = Number(rawStaffType);
  if (!Number.isNaN(numericStaffType) && numericStaffType > 0) {
    return numericStaffType;
  }

  if (typeof rawStaffType === 'string') {
    const label = rawStaffType.trim().toLowerCase();
    if (label.includes('proposed')) return 2;
    if (label.includes('actual')) return 1;
  }

  return fallbackType;
};

const isStaffRowObject = (obj: Record<string, unknown>): boolean => {
  return (
    'staffName' in obj ||
    'StaffName' in obj ||
    'name' in obj ||
    'Name' in obj ||
    'psStaffStatementId' in obj ||
    'PsStaffStatementId' in obj ||
    'PSStaffStatementId' in obj
  );
};

const mapRawToStaffItem = (
  item: Record<string, unknown>,
  fallbackAppId: number,
  defaultStaffType = 1
): StaffDetailItem => {
  const genderRaw = item.gender ?? item.Gender ?? 0;
  let parsedGender = Number(genderRaw);
  if (Number.isNaN(parsedGender)) {
    const gStr = String(genderRaw).trim().toLowerCase();
    if (gStr === 'male') parsedGender = 1;
    else if (gStr === 'female') parsedGender = 2;
    else if (gStr === 'other' || gStr === 'transgender') parsedGender = 3;
    else parsedGender = 0;
  }

  return {
    psStaffStatementId: Number(
      item.psStaffStatementId ??
        item.PsStaffStatementId ??
        item.PSStaffStatementId ??
        item.staffStatementId ??
        item.StaffStatementId ??
        item.id ??
        item.Id ??
        0
    ),
    appId: Number(item.appId ?? item.AppId ?? fallbackAppId),
    staffName: String(
      item.staffName ?? item.StaffName ?? item.name ?? item.Name ?? ''
    ),
    dateOfBirth: String(
      item.dateOfBirth ?? item.DateOfBirth ?? item.dob ?? item.DOB ?? ''
    ),
    gender: parsedGender,
    qualification: String(item.qualification ?? item.Qualification ?? ''),
    designation: String(item.designation ?? item.Designation ?? ''),
    subject: String(item.subject ?? item.Subject ?? ''),
    salary: Number(item.salary ?? item.Salary ?? 0),
    staffType: resolveStrictStaffType(item, defaultStaffType),
  };
};

interface StaffTableProps {
  sectionLabel: string;
  staffType: number;
  items: StaffDetailItem[];
  renderFetchedRowsBelowInput?: boolean;
  appId: number;
  headCode: string;
  resetSignal: number;
  genderSelectOptions: { value: string; label: string }[];
  onValidationNotice: (msg: string | null) => void;
  onRefreshSection: () => Promise<void>;
}

function StaffTable({
  sectionLabel,
  staffType,
  items,
  renderFetchedRowsBelowInput = false,
  appId,
  headCode,
  resetSignal,
  genderSelectOptions,
  onValidationNotice,
  onRefreshSection,
}: StaffTableProps) {
  const dispatch = useAppDispatch();
  const { savingStaffDetail, removingStaffDetailId } = useAppSelector(
    (state) => state.form1
  );

  const [draft, setDraft] = useState<StaffDraft>(EMPTY_DRAFT);
  const [errors, setErrors] = useState<StaffDraftErrors>({});
  const [isAddingRow, setIsAddingRow] = useState(false);

  useEffect(() => {
    setDraft(EMPTY_DRAFT);
    setErrors({});
  }, [resetSignal]);

  const setField = <K extends keyof StaffDraft>(
    key: K,
    value: StaffDraft[K]
  ) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
    onValidationNotice(null);
  };

  const validateDraft = (): { isValid: boolean; firstErrorMsg: string } => {
    const nextErrors: StaffDraftErrors = {};

    if (!draft.staffName || !draft.staffName.trim()) {
      nextErrors.staffName = 'Name is required';
    } else if (draft.staffName.trim().length < 2) {
      nextErrors.staffName = 'Enter at least 2 characters';
    }

    if (!draft.dateOfBirth) {
      nextErrors.dateOfBirth = 'Date of Birth is required';
    } else {
      const dobDate =
        draft.dateOfBirth instanceof Date
          ? draft.dateOfBirth
          : new Date(draft.dateOfBirth);
      if (Number.isNaN(dobDate.getTime())) {
        nextErrors.dateOfBirth = 'Invalid Date of Birth';
      } else {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        if (dobDate >= today) {
          nextErrors.dateOfBirth = 'Date of Birth must be in the past';
        }
      }
    }

    if (!draft.gender || Number(draft.gender) <= 0) {
      nextErrors.gender = 'Gender is required';
    }

    if (!draft.qualification || !draft.qualification.trim()) {
      nextErrors.qualification = 'Qualification is required';
    }

    if (!draft.designation || !draft.designation.trim()) {
      nextErrors.designation = 'Designation is required';
    }

    if (!draft.subject || !draft.subject.trim()) {
      nextErrors.subject = 'Subject is required';
    }

    const rawSalary = String(draft.salary ?? '').trim();
    const salaryNum = Number(rawSalary);
    if (!rawSalary || Number.isNaN(salaryNum) || salaryNum <= 0) {
      nextErrors.salary = 'Valid salary (> 0) is required';
    }

    setErrors(nextErrors);
    const errorList = Object.values(nextErrors).filter(Boolean) as string[];
    return {
      isValid: errorList.length === 0,
      firstErrorMsg: errorList.join(', '),
    };
  };

  const handleAddClick = async () => {
    dispatch(resetStaffDetailActionStatus());

    const { isValid, firstErrorMsg } = validateDraft();
    if (!isValid) {
      const fullMsg = `${sectionLabel}: Please fill all required fields (${firstErrorMsg}).`;
      onValidationNotice(fullMsg);
      return;
    }

    onValidationNotice(null);
    setIsAddingRow(true);

    try {
      const resultAction = await dispatch(
        saveForm1StaffDetails({
          payload: {
            appId,
            staffName: draft.staffName.trim(),
            dateOfBirth: formatApiDate(draft.dateOfBirth),
            gender: Number(draft.gender),
            qualification: draft.qualification.trim(),
            designation: draft.designation.trim(),
            subject: draft.subject.trim(),
            salary: Number(draft.salary),
            staffType,
          },
          headCode,
        })
      );

      if (saveForm1StaffDetails.fulfilled.match(resultAction)) {
        setDraft(EMPTY_DRAFT);
        setErrors({});
        onValidationNotice(null);
        await onRefreshSection();
      }
    } finally {
      setIsAddingRow(false);
    }
  };

  const handleRemoveClick = async (psStaffStatementId: number) => {
    dispatch(resetStaffDetailActionStatus());
    onValidationNotice(null);

    const resultAction = await dispatch(
      removeForm1StaffDetail({
        payload: {
          appId,
          psStaffStatementId,
        },
        headCode,
      })
    );

    if (removeForm1StaffDetail.fulfilled.match(resultAction)) {
      await onRefreshSection();
    }
  };

  const savedRows = items.map((member, idx) => {
    const isRemovingThis =
      removingStaffDetailId === member.psStaffStatementId;

    return (
      <Table.Tr
        key={
          member.psStaffStatementId > 0
            ? `${staffType}-${member.psStaffStatementId}`
            : `${staffType}-${idx}`
        }
      >
        <Table.Td>{member.staffName}</Table.Td>
        <Table.Td>{formatDisplayDate(member.dateOfBirth)}</Table.Td>
        <Table.Td>{getGenderLabel(member.gender)}</Table.Td>
        <Table.Td>{member.qualification}</Table.Td>
        <Table.Td>{member.designation}</Table.Td>
        <Table.Td>{member.subject}</Table.Td>
        <Table.Td>{member.salary}</Table.Td>
        <Table.Td>
          <Button
            type="button"
            color="red"
            variant="light"
            size="xs"
            loading={isRemovingThis}
            disabled={savingStaffDetail || Boolean(removingStaffDetailId)}
            onClick={() => handleRemoveClick(member.psStaffStatementId)}
          >
            Remove
          </Button>
        </Table.Td>
      </Table.Tr>
    );
  });

  const inputEntryRow = (
    <Table.Tr>
      <Table.Td>
        <TextInput
          placeholder="Name"
          aria-label="Name"
          value={draft.staffName}
          error={errors.staffName}
          onChange={(e) => setField('staffName', e.currentTarget.value)}
        />
      </Table.Td>

      <Table.Td>
        <DatePickerInput
          placeholder="dd/mm/yyyy"
          aria-label="Date of Birth"
          valueFormat="DD/MM/YYYY"
          maxDate={new Date()}
          value={draft.dateOfBirth}
          error={errors.dateOfBirth}
          onChange={(value) => setField('dateOfBirth', value)}
        />
      </Table.Td>

      <Table.Td>
        <Select
          placeholder="Please select"
          aria-label="Gender"
          data={genderSelectOptions}
          value={draft.gender || null}
          error={errors.gender}
          onChange={(value) => setField('gender', value ?? '')}
        />
      </Table.Td>

      <Table.Td>
        <TextInput
          placeholder="Qualification"
          aria-label="Qualification"
          value={draft.qualification}
          error={errors.qualification}
          onChange={(e) => setField('qualification', e.currentTarget.value)}
        />
      </Table.Td>

      <Table.Td>
        <TextInput
          placeholder="Designation"
          aria-label="Designation"
          value={draft.designation}
          error={errors.designation}
          onChange={(e) => setField('designation', e.currentTarget.value)}
        />
      </Table.Td>

      <Table.Td>
        <TextInput
          placeholder="Subject"
          aria-label="Subject"
          value={draft.subject}
          error={errors.subject}
          onChange={(e) => setField('subject', e.currentTarget.value)}
        />
      </Table.Td>

      <Table.Td>
        <NumberInput
          placeholder="Salary"
          aria-label="Salary"
          hideControls
          min={1}
          value={draft.salary}
          error={errors.salary}
          onChange={(value) => setField('salary', value)}
        />
      </Table.Td>

      <Table.Td>
        <Button
          type="button"
          color="green"
          variant="light"
          size="xs"
          loading={isAddingRow && savingStaffDetail}
          disabled={savingStaffDetail || Boolean(removingStaffDetailId)}
          onClick={handleAddClick}
        >
          Add
        </Button>
      </Table.Td>
    </Table.Tr>
  );

  return (
    <Table.ScrollContainer minWidth={1100}>
      <Table verticalSpacing="xs" withTableBorder>
        <Table.Thead>
          <Table.Tr>
            <Table.Th>
              Name{' '}
              <Text component="span" c="red">
                *
              </Text>
            </Table.Th>
            <Table.Th>
              Date of Birth{' '}
              <Text component="span" c="red">
                *
              </Text>
            </Table.Th>
            <Table.Th>
              Gender{' '}
              <Text component="span" c="red">
                *
              </Text>
            </Table.Th>
            <Table.Th>
              Qualification{' '}
              <Text component="span" c="red">
                *
              </Text>
            </Table.Th>
            <Table.Th>
              Designation{' '}
              <Text component="span" c="red">
                *
              </Text>
            </Table.Th>
            <Table.Th>
              Subject{' '}
              <Text component="span" c="red">
                *
              </Text>
            </Table.Th>
            <Table.Th>
              Salary{' '}
              <Text component="span" c="red">
                *
              </Text>
            </Table.Th>
            <Table.Th w={120}>Action</Table.Th>
          </Table.Tr>
        </Table.Thead>

        <Table.Tbody>
          {renderFetchedRowsBelowInput ? (
            <>
              {inputEntryRow}
              {savedRows}
            </>
          ) : (
            <>
              {savedRows}
              {inputEntryRow}
            </>
          )}
        </Table.Tbody>
      </Table>
    </Table.ScrollContainer>
  );
}

/* Step 8 of Form-I: Staff Details */
const StaffDetails = forwardRef<StaffDetailsRef, StaffDetailsProps>(
  ({ appId, headCode }, ref) => {
    const dispatch = useAppDispatch();
    const {
      savedAppId,
      staffDetails,
      staffDetailActionError,
      staffDetailActionSuccess,
      activeSectionHeadCode,
      activeSectionDetails,
      form1Heads,
    } = useAppSelector((state) => state.form1);

    const [resetCounter, setResetCounter] = useState(0);
    const [validationNotice, setValidationNotice] = useState<string | null>(
      null
    );

    const genderSelectOptions = useMemo(
      () =>
        toSelectOptions(
          GenderData.map((g) => ({ id: Number(g.id), name: g.name }))
        ),
      []
    );

    const activeAppId =
      (appId && appId > 0 ? appId : savedAppId) || DEFAULT_FALLBACK_APP_ID;

    useEffect(() => {
      if (!form1Heads) {
        dispatch(fetchForm1Master({ keys: 'form1Heads' }));
      }
    }, [dispatch, form1Heads]);

    const resolvedStaffHeadCode = useMemo(() => {
      if (headCode && headCode.trim() && headCode.trim().toLowerCase() !== 'staff') {
        return headCode.trim();
      }

      const sideBarHeads = form1Heads?.sideBarHeads || [];
      const matchedHead =
        sideBarHeads.find((h) => {
          const title = (h.headTitle || '').toLowerCase();
          const code = (h.headCode || '').toLowerCase();
          return (
            (title.includes('staff detail') ||
              code.includes('staffdetail') ||
              code.includes('staff_detail')) &&
            !title.includes('statement') &&
            !code.includes('statement')
          );
        }) ||
        sideBarHeads.find((h) => {
          const title = (h.headTitle || '').toLowerCase();
          const code = (h.headCode || '').toLowerCase();
          return (
            (title.includes('staff') || code.includes('staff')) &&
            code !== 'staff' &&
            !title.includes('statement') &&
            !code.includes('statement')
          );
        });

      if (matchedHead?.headCode) {
        return matchedHead.headCode;
      }

      if (
        activeSectionHeadCode &&
        activeSectionHeadCode.toLowerCase().includes('staffdetail') &&
        !activeSectionHeadCode.toLowerCase().includes('statement')
      ) {
        return activeSectionHeadCode;
      }

      return '';
    }, [headCode, form1Heads, activeSectionHeadCode]);

    const refreshSectionDetails = async () => {
      if (activeAppId > 0 && resolvedStaffHeadCode) {
        await dispatch(
          fetchForm1SectionDetails({
            appId: activeAppId,
            headCode: resolvedStaffHeadCode,
          })
        );
        dispatch(fetchForm1Master({ keys: 'form1Heads', forceRefresh: true }));
      }
    };

    useEffect(() => {
      if (activeAppId > 0 && resolvedStaffHeadCode) {
        dispatch(
          fetchForm1SectionDetails({
            appId: activeAppId,
            headCode: resolvedStaffHeadCode,
          })
        );
      }
      return () => {
        dispatch(resetStaffDetailActionStatus());
      };
    }, [dispatch, activeAppId, resolvedStaffHeadCode]);

    // Always parse activeSectionDetails directly first so Type=1 / Type=2 from API are never lost
    const effectiveStaffDetails = useMemo<StaffDetailItem[]>(() => {
      const rawSec = activeSectionDetails;
      if (rawSec) {
        const extracted: StaffDetailItem[] = [];

        const parseNode = (node: unknown, defaultType = 1) => {
          if (!node) return;

          if (typeof node === 'string') {
            const trimmed = node.trim();
            if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
              try {
                parseNode(JSON.parse(trimmed), defaultType);
              } catch {
                // ignore non-JSON
              }
            }
            return;
          }

          if (Array.isArray(node)) {
            node.forEach((entry) => parseNode(entry, defaultType));
            return;
          }

          if (typeof node === 'object') {
            const obj = node as Record<string, unknown>;
            if (isStaffRowObject(obj)) {
              extracted.push(mapRawToStaffItem(obj, activeAppId, defaultType));
              return;
            }

            for (const [key, val] of Object.entries(obj)) {
              const keyLower = key.toLowerCase();
              const inferredType = keyLower.includes('proposed')
                ? 2
                : defaultType;
              parseNode(val, inferredType);
            }
          }
        };

        parseNode(rawSec, 1);
        if (extracted.length > 0) return extracted;
      }

      return staffDetails;
    }, [activeSectionDetails, staffDetails, activeAppId]);

    const { actualStaffList, proposedStaffList } = useMemo(() => {
      const actual: StaffDetailItem[] = [];
      const proposed: StaffDetailItem[] = [];

      effectiveStaffDetails.forEach((item) => {
        if (Number(item.staffType) === 2 || Number(item.staffType) === 5) {
          proposed.push(item);
        } else {
          actual.push(item);
        }
      });

      return { actualStaffList: actual, proposedStaffList: proposed };
    }, [effectiveStaffDetails]);

    useImperativeHandle(ref, () => ({
      submitForm: async () => {
        await refreshSectionDetails();
        return true;
      },
      resetForm: () => {
        setResetCounter((c) => c + 1);
        setValidationNotice(null);
        dispatch(resetStaffDetailActionStatus());
      },
    }));

    return (
      <Stack gap="lg">
        {/* Heading */}
        <Stack gap={2}>
          <Title fz={{ base: 18, lg: 22 }} className="form-step__title">
            Staff Details
          </Title>
          <Text size="sm" c="dimmed">
            Staff statement with salary
          </Text>
        </Stack>

        <Divider />

        {validationNotice && (
          <Alert
            color="red"
            title={validationNotice}
            withCloseButton
            onClose={() => setValidationNotice(null)}
          />
        )}

        {staffDetailActionError && (
          <Alert
            color="red"
            title={staffDetailActionError}
            withCloseButton
            onClose={() => dispatch(resetStaffDetailActionStatus())}
          />
        )}

        {staffDetailActionSuccess && (
          <Alert
            color="green"
            title={staffDetailActionSuccess}
            withCloseButton
            onClose={() => dispatch(resetStaffDetailActionStatus())}
          />
        )}

        {/* A. Actual staff (Type === 1 rendered ABOVE input row) */}
        <Stack gap="md">
          <FormSectionTitle
            letter="A"
            title="Actual Staff Statement with Salary"
          />
          <Text size="sm" c="dimmed">
            Please fill the details and press the Add button
          </Text>
          <StaffTable
            sectionLabel="Actual Staff"
            staffType={1}
            items={actualStaffList}
            renderFetchedRowsBelowInput={false}
            appId={activeAppId}
            headCode={resolvedStaffHeadCode}
            resetSignal={resetCounter}
            genderSelectOptions={genderSelectOptions}
            onValidationNotice={setValidationNotice}
            onRefreshSection={refreshSectionDetails}
          />
        </Stack>

        {/* B. Proposed staff (Type === 2 rendered BELOW input row) */}
        <Stack gap="md">
          <FormSectionTitle
            letter="B"
            title="Proposed Staff Statement with Salary"
          />
          <Text size="sm" c="dimmed">
            Please fill the details and press the Add button
          </Text>
          <StaffTable
            sectionLabel="Proposed Staff"
            staffType={2}
            items={proposedStaffList}
            renderFetchedRowsBelowInput={true}
            appId={activeAppId}
            headCode={resolvedStaffHeadCode}
            resetSignal={resetCounter}
            genderSelectOptions={genderSelectOptions}
            onValidationNotice={setValidationNotice}
            onRefreshSection={refreshSectionDetails}
          />
        </Stack>
      </Stack>
    );
  }
);

StaffDetails.displayName = 'StaffDetails';

export default StaffDetails;