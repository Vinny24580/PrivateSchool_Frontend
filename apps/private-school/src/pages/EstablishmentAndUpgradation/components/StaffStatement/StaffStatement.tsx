import {
  Alert,
  Divider,
  Flex,
  NumberInput,
  Select,
  SimpleGrid,
  Stack,
  Text,
  Title,
} from '@mantine/core';
import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';
import FormSectionTitle from '../../../../common/components/FormSectionTitle/FormSectionTitle';
import {
  DEFAULT_FALLBACK_APP_ID,
  fetchForm1SectionDetails,
  saveForm1StaffStatement,
} from '../../../../redux/form1/form1Slice';
import { SaveStaffStatementPayload } from '../../../../redux/form1/form1Types';
import { useAppDispatch, useAppSelector } from '../../../../redux/hooks';
import { yesNoOptions } from '../../data/options';

export interface StaffStatementRef {
  submitForm: () => Promise<boolean>;
  resetForm: () => void;
}

interface StaffStatementProps {
  appId?: number;
  headCode?: string;
}

interface StaffStatementFormValues {
  isPayScaleAsAppendixA: string;
  isRuleUnder162: string;
  payHeadOfInsti: number | string;
  payLecturer: number | string;
  payMaster: number | string;
  payTeacher: number | string;
  payNonTeach: number | string;
}

type FormField = keyof StaffStatementFormValues;
type FormErrors = Partial<Record<FormField, string>>;

interface BannerFeedback {
  type: 'error' | 'success';
  title: string;
  message: string;
}

type PayScaleField =
  | 'payHeadOfInsti'
  | 'payLecturer'
  | 'payMaster'
  | 'payTeacher'
  | 'payNonTeach';

const staffQuestions = [
  {
    id: 'staff-same-pay-scale',
    field: 'isPayScaleAsAppendixA' as const,
    label:
      'Whether pay scale would be same as provided in Appendix A attached with Haryana School Education Rule-2003',
  },
  {
    id: 'staff-rules-162',
    field: 'isRuleUnder162' as const,
    label: 'Rules & Regulations for staff under rule-162',
  },
];

const payScales: { id: string; field: PayScaleField; label: string }[] = [
  {
    id: 'pay-head',
    field: 'payHeadOfInsti',
    label: 'Head of institution (Principal/Head Master)',
  },
  {
    id: 'pay-lecturer',
    field: 'payLecturer',
    label: 'Lecturer',
  },
  {
    id: 'pay-master',
    field: 'payMaster',
    label: 'Master/Mistress',
  },
  {
    id: 'pay-teacher',
    field: 'payTeacher',
    label: 'Teacher (JBT/C&T/Language/PTI)',
  },
  {
    id: 'pay-non-teaching',
    field: 'payNonTeach',
    label: 'Non-Teaching staff (Clerk/Lab assistant/Class IV)',
  },
];

const MAX_PAY_SCALE = 100000000;

const initialFormValues: StaffStatementFormValues = {
  isPayScaleAsAppendixA: '',
  isRuleUnder162: '',
  payHeadOfInsti: '',
  payLecturer: '',
  payMaster: '',
  payTeacher: '',
  payNonTeach: '',
};

/**
 * Matches the exact `value` string configured in `yesNoOptions`
 * (whether `yesNoOptions` uses 'Yes'/'No', 'yes'/'no', '1'/'0', or 'true'/'false').
 */
const resolveYesNoOptionValue = (
  val: unknown,
  options: Array<{ value: string; label: string }>
): string => {
  if (val === null || val === undefined || val === '') return '';

  const normalized = String(val).trim().toLowerCase();
  const isYes =
    val === true ||
    val === 1 ||
    normalized === 'true' ||
    normalized === 'yes' ||
    normalized === '1';
  const isNo =
    val === false ||
    val === 0 ||
    normalized === 'false' ||
    normalized === 'no' ||
    normalized === '0';

  if (!isYes && !isNo) return '';

  const matched = options.find((opt) => {
    const optVal = String(opt.value ?? '')
      .trim()
      .toLowerCase();
    const optLbl = String(opt.label ?? '')
      .trim()
      .toLowerCase();
    if (isYes) {
      return (
        optVal === 'yes' ||
        optVal === 'true' ||
        optVal === '1' ||
        optLbl === 'yes'
      );
    }
    return (
      optVal === 'no' || optVal === 'false' || optVal === '0' || optLbl === 'no'
    );
  });

  if (matched) return matched.value;
  return isYes ? 'yes' : 'no';
};

const isOptionYes = (selectedValue: string): boolean => {
  const normalized = String(selectedValue ?? '')
    .trim()
    .toLowerCase();
  return normalized === 'yes' || normalized === 'true' || normalized === '1';
};

const isOptionNo = (selectedValue: string): boolean => {
  const normalized = String(selectedValue ?? '')
    .trim()
    .toLowerCase();
  return normalized === 'no' || normalized === 'false' || normalized === '0';
};

const validateSingleField = (
  field: FormField,
  values: StaffStatementFormValues
): string | undefined => {
  if (field === 'isPayScaleAsAppendixA') {
    return !values.isPayScaleAsAppendixA
      ? 'Please select whether pay scale is same as Appendix A'
      : undefined;
  }

  if (field === 'isRuleUnder162') {
    return !values.isRuleUnder162
      ? 'Please select Rules & Regulations under rule-162'
      : undefined;
  }

  const payLabels: Record<PayScaleField, string> = {
    payHeadOfInsti: 'Head of institution (Principal/Head Master)',
    payLecturer: 'Lecturer',
    payMaster: 'Master/Mistress',
    payTeacher: 'Teacher (JBT/C&T/Language/PTI)',
    payNonTeach: 'Non-Teaching staff (Clerk/Lab assistant/Class IV)',
  };

  const label = payLabels[field];
  const value = values[field];

  if (value === '' || value === null || value === undefined) {
    return `${label} pay scale is required`;
  }

  const num = Number(value);
  if (Number.isNaN(num) || !Number.isFinite(num)) {
    return 'Please enter a valid numeric pay scale';
  }

  if (num < 0) {
    return 'Pay scale cannot be negative';
  }

  if (num > MAX_PAY_SCALE) {
    return 'Pay scale exceeds maximum allowed limit';
  }

  if (isOptionNo(values.isPayScaleAsAppendixA) && num <= 0) {
    return `${label} pay scale must be greater than 0 when Appendix A pay scale is No`;
  }

  return undefined;
};

const validateAllFields = (values: StaffStatementFormValues): FormErrors => {
  const fields: FormField[] = [
    'isPayScaleAsAppendixA',
    'isRuleUnder162',
    'payHeadOfInsti',
    'payLecturer',
    'payMaster',
    'payTeacher',
    'payNonTeach',
  ];

  const nextErrors: FormErrors = {};
  for (const field of fields) {
    const err = validateSingleField(field, values);
    if (err) {
      nextErrors[field] = err;
    }
  }
  return nextErrors;
};

const StaffStatement = forwardRef<StaffStatementRef, StaffStatementProps>(
  ({ appId, headCode }, ref) => {
    const dispatch = useAppDispatch();
    const {
      savedAppId,
      activeSectionHeadCode,
      activeSectionDetails,
      staffStatementError,
    } = useAppSelector((state) => state.form1);

    const normalizedYesNoOptions = useMemo(
      () =>
        Array.isArray(yesNoOptions) && yesNoOptions.length > 0
          ? yesNoOptions.map((opt) =>
              typeof opt === 'string' ? { value: opt, label: opt } : opt
            )
          : [
              { value: 'yes', label: 'Yes' },
              { value: 'no', label: 'No' },
            ],
      []
    );

    const [values, setValues] =
      useState<StaffStatementFormValues>(initialFormValues);
    const [errors, setErrors] = useState<FormErrors>({});
    const [feedback, setFeedback] = useState<BannerFeedback | null>(null);
    const alertRef = useRef<HTMLDivElement | null>(null);
    const skipNextPrefillBannerClearRef = useRef(false);

    const effectiveAppId =
      Number(appId ?? 0) || Number(savedAppId ?? 0) || DEFAULT_FALLBACK_APP_ID;

    const effectiveHeadCode = headCode || 'STAFF_STATEMENT';

    const showFeedback = (nextFeedback: BannerFeedback) => {
      setFeedback(nextFeedback);
      requestAnimationFrame(() => {
        alertRef.current?.scrollIntoView({
          behavior: 'smooth',
          block: 'center',
        });
      });
    };

    // Auto-prefill when activeSectionDetails arrives for this tab's headCode
    useEffect(() => {
      if (!activeSectionDetails) return;
      if (
        headCode &&
        activeSectionHeadCode &&
        activeSectionHeadCode !== headCode
      ) {
        return;
      }

      const rawObj = Array.isArray(activeSectionDetails)
        ? activeSectionDetails[0]
        : activeSectionDetails;

      if (!rawObj || typeof rawObj !== 'object') return;

      const outer = rawObj as Record<string, unknown>;
      const inner =
        outer.response && typeof outer.response === 'object'
          ? (outer.response as Record<string, unknown>)
          : outer.data && typeof outer.data === 'object'
          ? (outer.data as Record<string, unknown>)
          : outer;

      const data = Array.isArray(inner)
        ? (inner[0] as Record<string, unknown>)
        : inner;

      if (!data || typeof data !== 'object') return;

      const hasStaffKeys =
        'isPayScaleAsAppendixA' in data ||
        'IsPayScaleAsAppendixA' in data ||
        'isRuleUnder162' in data ||
        'IsRuleUnder162' in data ||
        'payHeadOfInsti' in data ||
        'PayHeadOfInsti' in data ||
        'payHeadOfInstitution' in data ||
        'PayHeadOfInstitution' in data;

      if (!hasStaffKeys) return;

      const parsePrefillNumber = (val: unknown): number | string => {
        if (val === null || val === undefined || val === '') return 0;
        const parsed = Number(val);
        return Number.isNaN(parsed) ? '' : parsed;
      };

      const rawAppendixA =
        data.isPayScaleAsAppendixA !== undefined
          ? data.isPayScaleAsAppendixA
          : data.IsPayScaleAsAppendixA;

      const rawRule162 =
        data.isRuleUnder162 !== undefined
          ? data.isRuleUnder162
          : data.IsRuleUnder162;

      const rawPayHead =
        data.payHeadOfInsti ??
        data.PayHeadOfInsti ??
        data.payHeadOfInstitution ??
        data.PayHeadOfInstitution;

      setValues({
        isPayScaleAsAppendixA: resolveYesNoOptionValue(
          rawAppendixA,
          normalizedYesNoOptions
        ),
        isRuleUnder162: resolveYesNoOptionValue(
          rawRule162,
          normalizedYesNoOptions
        ),
        payHeadOfInsti: parsePrefillNumber(rawPayHead),
        payLecturer: parsePrefillNumber(data.payLecturer ?? data.PayLecturer),
        payMaster: parsePrefillNumber(data.payMaster ?? data.PayMaster),
        payTeacher: parsePrefillNumber(data.payTeacher ?? data.PayTeacher),
        payNonTeach: parsePrefillNumber(data.payNonTeach ?? data.PayNonTeach),
      });
      setErrors({});

      if (skipNextPrefillBannerClearRef.current) {
        skipNextPrefillBannerClearRef.current = false;
      } else {
        setFeedback(null);
      }
    }, [
      activeSectionDetails,
      activeSectionHeadCode,
      headCode,
      normalizedYesNoOptions,
    ]);

    const handleAppendixAChange = (val: string | null) => {
      const nextVal = val ?? '';
      const updatedValues: StaffStatementFormValues = {
        ...values,
        isPayScaleAsAppendixA: nextVal,
      };

      if (isOptionYes(nextVal)) {
        payScales.forEach((p) => {
          if (updatedValues[p.field] === '') {
            updatedValues[p.field] = 0;
          }
        });
      }

      setValues(updatedValues);
      setFeedback(null);

      setErrors((prev) => {
        const nextErrors = { ...prev };
        const appendixErr = validateSingleField(
          'isPayScaleAsAppendixA',
          updatedValues
        );
        if (appendixErr) {
          nextErrors.isPayScaleAsAppendixA = appendixErr;
        } else {
          delete nextErrors.isPayScaleAsAppendixA;
        }

        if (isOptionYes(nextVal)) {
          payScales.forEach((p) => {
            delete nextErrors[p.field];
          });
        } else if (isOptionNo(nextVal)) {
          payScales.forEach((p) => {
            const payErr = validateSingleField(p.field, updatedValues);
            if (payErr) {
              nextErrors[p.field] = payErr;
            } else {
              delete nextErrors[p.field];
            }
          });
        }

        return nextErrors;
      });
    };

    const handleRule162Change = (val: string | null) => {
      const nextVal = val ?? '';
      const updatedValues: StaffStatementFormValues = {
        ...values,
        isRuleUnder162: nextVal,
      };
      setValues(updatedValues);
      setFeedback(null);

      setErrors((prev) => {
        const nextErrors = { ...prev };
        const ruleErr = validateSingleField('isRuleUnder162', updatedValues);
        if (ruleErr) {
          nextErrors.isRuleUnder162 = ruleErr;
        } else {
          delete nextErrors.isRuleUnder162;
        }
        return nextErrors;
      });
    };

    const handlePayChange = (field: PayScaleField, val: number | string) => {
      const updatedValues: StaffStatementFormValues = {
        ...values,
        [field]: val,
      };
      setValues(updatedValues);
      setFeedback(null);

      setErrors((prev) => {
        const nextErrors = { ...prev };
        const fieldErr = validateSingleField(field, updatedValues);
        if (fieldErr) {
          nextErrors[field] = fieldErr;
        } else {
          delete nextErrors[field];
        }
        return nextErrors;
      });
    };

    const handleFieldBlur = (field: FormField) => {
      const err = validateSingleField(field, values);
      setErrors((prev) => {
        const nextErrors = { ...prev };
        if (err) {
          nextErrors[field] = err;
        } else {
          delete nextErrors[field];
        }
        return nextErrors;
      });
    };

    useImperativeHandle(ref, () => ({
      submitForm: async () => {
        setFeedback(null);

        const nextErrors = validateAllFields(values);
        setErrors(nextErrors);

        const errorKeys = Object.keys(nextErrors) as FormField[];
        if (errorKeys.length > 0) {
          const firstErrorKey = errorKeys[0];
          const firstErrorMsg =
            nextErrors[firstErrorKey] ||
            'Please fill all required fields correctly.';

          showFeedback({
            type: 'error',
            title: 'Please fix the following errors',
            message: firstErrorMsg,
          });

          const errorElement = document.querySelector(
            `[name="${firstErrorKey}"], #${firstErrorKey}`
          ) as HTMLElement | null;
          errorElement?.focus?.();
          return false;
        }

        if (!effectiveAppId || effectiveAppId <= 0) {
          showFeedback({
            type: 'error',
            title: 'Application ID Missing',
            message:
              'Please save General Details first so an Application ID is generated.',
          });
          return false;
        }

        const payload: SaveStaffStatementPayload = {
          appId: effectiveAppId,
          isPayScaleAsAppendixA: isOptionYes(values.isPayScaleAsAppendixA),
          isRuleUnder162: isOptionYes(values.isRuleUnder162),
          payHeadOfInsti: Number(values.payHeadOfInsti) || 0,
          payLecturer: Number(values.payLecturer) || 0,
          payMaster: Number(values.payMaster) || 0,
          payTeacher: Number(values.payTeacher) || 0,
          payNonTeach: Number(values.payNonTeach) || 0,
        };

        try {
          const resultAction = await dispatch(saveForm1StaffStatement(payload));

          if (saveForm1StaffStatement.fulfilled.match(resultAction)) {
            const responseData = resultAction.payload as
              | Record<string, unknown>
              | undefined;

            if (
              responseData &&
              typeof responseData === 'object' &&
              responseData.status === false
            ) {
              const apiMsg = String(
                responseData.message ||
                  responseData.error ||
                  'Unable to save Staff Statement.'
              );
              showFeedback({
                type: 'error',
                title: 'Save Failed',
                message: apiMsg,
              });
              return false;
            }

            const successMsg = String(
              responseData?.message ||
                responseData?.response ||
                'Staff Statement details saved successfully!'
            );

            // Prevent the section-details refetch from wiping out the success banner
            skipNextPrefillBannerClearRef.current = true;
            showFeedback({
              type: 'success',
              title: 'Saved Successfully',
              message: successMsg,
            });

            if (effectiveAppId > 0 && effectiveHeadCode) {
              dispatch(
                fetchForm1SectionDetails({
                  appId: effectiveAppId,
                  headCode: effectiveHeadCode,
                })
              );
            }

            // Brief pause so user can see the API success message before navigating to next tab
            await new Promise((resolve) => setTimeout(resolve, 900));
            return true;
          }

          const rejectedMessage =
            (resultAction.payload as string) ||
            'Failed to save Staff Statement. Please try again.';
          showFeedback({
            type: 'error',
            title: 'Error Saving Staff Statement',
            message: rejectedMessage,
          });
          return false;
        } catch (err: unknown) {
          const fallbackMessage =
            err instanceof Error
              ? err.message
              : 'An unexpected error occurred while saving Staff Statement.';
          showFeedback({
            type: 'error',
            title: 'Unexpected Error',
            message: fallbackMessage,
          });
          return false;
        }
      },
      resetForm: () => {
        setValues(initialFormValues);
        setErrors({});
        setFeedback(null);
      },
    }));

    const activeAlert =
      feedback ??
      (staffStatementError
        ? {
            type: 'error' as const,
            title: 'Error',
            message: staffStatementError,
          }
        : null);

    return (
      <Stack gap="lg">
        {/* Heading */}
        <Stack gap={2}>
          <Title fz={{ base: 18, lg: 22 }} className="form-step__title">
            Staff Statement
          </Title>
          <Text size="sm" c="dimmed">
            Proposed Staff Statement Details
          </Text>
        </Stack>

        {activeAlert && (
          <div ref={alertRef}>
            <Alert
              color={activeAlert.type === 'success' ? 'green' : 'red'}
              title={activeAlert.message}
              variant="light"
              withCloseButton
              onClose={() => setFeedback(null)}
            />
          </div>
        )}

        <Divider />

        {/* A. Pay scale and rules */}
        <Stack gap="md">
          <FormSectionTitle letter="A" title="Pay Scale & Rules" />
          <Stack gap="sm" className="form-step__panel">
            {staffQuestions.map((q, index) => (
              <Stack key={q.id} gap="sm">
                {index > 0 && <Divider />}
                <Flex
                  direction={{ base: 'column', sm: 'row' }}
                  justify="space-between"
                  align={{ base: 'stretch', sm: 'center' }}
                  gap="sm"
                >
                  <Text component="label" htmlFor={q.id} size="sm" fw={600}>
                    {q.label}{' '}
                    <Text component="span" c="red">
                      *
                    </Text>
                  </Text>
                  {q.field === 'isPayScaleAsAppendixA' ? (
                    <Select
                      id={q.id}
                      name={q.field}
                      w={{ base: '100%', sm: 180 }}
                      style={{ flexShrink: 0 }}
                      placeholder="Please select"
                      data={normalizedYesNoOptions}
                      value={values.isPayScaleAsAppendixA || null}
                      onChange={handleAppendixAChange}
                      onBlur={() => handleFieldBlur('isPayScaleAsAppendixA')}
                      error={errors.isPayScaleAsAppendixA}
                    />
                  ) : (
                    <Select
                      id={q.id}
                      name={q.field}
                      w={{ base: '100%', sm: 180 }}
                      style={{ flexShrink: 0 }}
                      placeholder="Please select"
                      data={normalizedYesNoOptions}
                      value={values.isRuleUnder162 || null}
                      onChange={handleRule162Change}
                      onBlur={() => handleFieldBlur('isRuleUnder162')}
                      error={errors.isRuleUnder162}
                    />
                  )}
                </Flex>
              </Stack>
            ))}
          </Stack>
        </Stack>

        {/* B. Pay scales */}
        <Stack gap="md">
          <FormSectionTitle letter="B" title="If no, then specify pay scales" />
          <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="sm">
            {payScales.map((pay) => (
              <NumberInput
                key={pay.id}
                id={pay.id}
                name={pay.field}
                label={pay.label}
                placeholder="Enter pay scale"
                min={0}
                max={MAX_PAY_SCALE}
                allowNegative={false}
                hideControls
                withAsterisk
                value={values[pay.field]}
                onChange={(val) => handlePayChange(pay.field, val)}
                onBlur={() => handleFieldBlur(pay.field)}
                error={errors[pay.field]}
              />
            ))}
          </SimpleGrid>
        </Stack>
      </Stack>
    );
  }
);

StaffStatement.displayName = 'StaffStatement';

export default StaffStatement;
