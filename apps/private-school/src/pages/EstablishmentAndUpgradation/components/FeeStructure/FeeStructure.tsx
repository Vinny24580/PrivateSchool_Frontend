import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Alert, Divider, Stack, Text, Title } from '@mantine/core';
import YesNoQuestions from '../../../../common/components/YesNoQuestions/YesNoQuestions';
import { useAppDispatch, useAppSelector } from '../../../../redux/hooks';
import {
  DEFAULT_FALLBACK_APP_ID,
  fetchForm1Master,
  fetchForm1SectionDetails,
  resetSaveFeeStructureStatus,
  saveForm1FeeStructure,
} from '../../../../redux/form1/form1Slice';

export interface FeeStructureProps {
  appId?: number;
  headCode?: string;
}

export interface FeeStructureRef {
  submitForm: () => Promise<boolean>;
  resetForm: () => void;
}

const feeQuestions = [
  {
    id: 'fee-classwise',
    label: 'Class-wise fee & funds',
    hint: 'No funds except Red Cross, CWF and Sports funds',
  },
  { id: 'fee-notice-board', label: 'To be displayed on notice board?' },
  { id: 'fee-receipt', label: 'Issue of fee receipt?' },
  {
    id: 'fee-rules',
    label: 'Whether fee is charged according to the Rule 158 & 159?',
  },
];

const DEFAULT_ANSWERS: Record<string, string> = {
  'fee-classwise': 'No',
  'fee-notice-board': 'No',
  'fee-receipt': 'No',
  'fee-rules': 'No',
};

const parseApiBooleanToYesNo = (raw: unknown): 'Yes' | 'No' => {
  if (raw === true || raw === 1) return 'Yes';
  const str = String(raw ?? '')
    .trim()
    .toLowerCase();
  if (str === 'true' || str === 'yes' || str === '1') return 'Yes';
  return 'No';
};

const pickCaseInsensitive = (
  obj: Record<string, unknown>,
  ...keys: string[]
): unknown => {
  for (const k of keys) {
    if (k in obj && obj[k] !== undefined && obj[k] !== null) {
      return obj[k];
    }
  }
  const map = new Map<string, unknown>();
  Object.entries(obj).forEach(([k, v]) => map.set(k.toLowerCase(), v));
  for (const k of keys) {
    const found = map.get(k.toLowerCase());
    if (found !== undefined && found !== null) return found;
  }
  return undefined;
};

const isYesSelected = (val: string | undefined): boolean => {
  const normalized = (val || 'No').trim().toLowerCase();
  return normalized === 'yes' || normalized === '1' || normalized === 'true';
};

/* Step 9 of Form-I: Fee Structure */
const FeeStructure = forwardRef<FeeStructureRef, FeeStructureProps>(
  ({ appId, headCode }, ref) => {
    const dispatch = useAppDispatch();
    const {
      savedAppId,
      form1Heads,
      activeSectionHeadCode,
      activeSectionDetails,
      saveFeeStructureError,
      saveFeeStructureSuccess,
    } = useAppSelector((state) => state.form1);

    const [answers, setAnswers] = useState<Record<string, string>>(() => ({
      ...DEFAULT_ANSWERS,
    }));
    const hasUserEditedRef = useRef(false);

    const activeAppId =
      (appId && appId > 0 ? appId : savedAppId) || DEFAULT_FALLBACK_APP_ID;

    useEffect(() => {
      if (!form1Heads) {
        dispatch(fetchForm1Master({ keys: 'form1Heads' }));
      }
    }, [dispatch, form1Heads]);

    const resolvedFeeHeadCode = useMemo(() => {
      if (headCode && headCode.trim()) return headCode.trim();

      const sideBarHeads = form1Heads?.sideBarHeads || [];
      const matchedHead = sideBarHeads.find((h) => {
        const title = (h.headTitle || '').toLowerCase();
        const code = (h.headCode || '').toLowerCase();
        return (
          title.includes('fee structure') ||
          code.includes('feestructure') ||
          code.includes('fee_structure')
        );
      });

      if (matchedHead?.headCode) return matchedHead.headCode;

      if (
        activeSectionHeadCode &&
        activeSectionHeadCode.toLowerCase().includes('structure')
      ) {
        return activeSectionHeadCode;
      }

      return '';
    }, [headCode, form1Heads, activeSectionHeadCode]);

    useEffect(() => {
      hasUserEditedRef.current = false;
      if (activeAppId > 0 && resolvedFeeHeadCode) {
        dispatch(
          fetchForm1SectionDetails({
            appId: activeAppId,
            headCode: resolvedFeeHeadCode,
          })
        );
      }
      return () => {
        dispatch(resetSaveFeeStructureStatus());
      };
    }, [dispatch, activeAppId, resolvedFeeHeadCode]);

    // Prefetch saved answers from GetForm1SectionDetails
    useEffect(() => {
      if (hasUserEditedRef.current) return;
      if (!activeSectionDetails) return;
      if (
        resolvedFeeHeadCode &&
        activeSectionHeadCode &&
        activeSectionHeadCode.toLowerCase() !==
          resolvedFeeHeadCode.toLowerCase()
      ) {
        return;
      }

      let rawObj: unknown = activeSectionDetails;
      if (typeof rawObj === 'string') {
        try {
          rawObj = JSON.parse(rawObj);
        } catch {
          return;
        }
      }
      if (Array.isArray(rawObj)) {
        rawObj = rawObj[0];
      }
      if (!rawObj || typeof rawObj !== 'object') return;

      const obj = rawObj as Record<string, unknown>;
      const rawClassWise = pickCaseInsensitive(
        obj,
        'isClassWiseFee',
        'IsClassWiseFee'
      );
      const rawNoticeBoard = pickCaseInsensitive(
        obj,
        'isDisplayedOnNoticeBoard',
        'IsDisplayedOnNoticeBoard'
      );
      const rawIssueReceipt = pickCaseInsensitive(
        obj,
        'isIssueFeeReceipt',
        'IsIssueFeeReceipt'
      );
      const rawChargeRule = pickCaseInsensitive(
        obj,
        'isChargeAsRule',
        'IsChargeAsRule'
      );

      if (
        rawClassWise === undefined &&
        rawNoticeBoard === undefined &&
        rawIssueReceipt === undefined &&
        rawChargeRule === undefined
      ) {
        return;
      }

      setAnswers({
        'fee-classwise': parseApiBooleanToYesNo(rawClassWise),
        'fee-notice-board': parseApiBooleanToYesNo(rawNoticeBoard),
        'fee-receipt': parseApiBooleanToYesNo(rawIssueReceipt),
        'fee-rules': parseApiBooleanToYesNo(rawChargeRule),
      });
    }, [activeSectionDetails, activeSectionHeadCode, resolvedFeeHeadCode]);

    const handleQuestionChange = (questionId: string, value: string) => {
      hasUserEditedRef.current = true;
      const normalizedVal = isYesSelected(value) ? 'Yes' : 'No';
      setAnswers((prev) => ({
        ...DEFAULT_ANSWERS,
        ...prev,
        [questionId]: normalizedVal,
      }));
      dispatch(resetSaveFeeStructureStatus());
    };

    useImperativeHandle(ref, () => ({
      submitForm: async () => {
        dispatch(resetSaveFeeStructureStatus());

        const finalAnswers: Record<string, string> = {
          ...DEFAULT_ANSWERS,
          ...answers,
        };

        const resultAction = await dispatch(
          saveForm1FeeStructure({
            payload: {
              appId: activeAppId,
              isClassWiseFee: isYesSelected(finalAnswers['fee-classwise']),
              isDisplayedOnNoticeBoard: isYesSelected(
                finalAnswers['fee-notice-board']
              ),
              isIssueFeeReceipt: isYesSelected(finalAnswers['fee-receipt']),
              isChargeAsRule: isYesSelected(finalAnswers['fee-rules']),
            },
            headCode: resolvedFeeHeadCode,
          })
        );

        if (saveForm1FeeStructure.fulfilled.match(resultAction)) {
          // Wait 900ms so the user clearly sees the green success alert before moving to Fee Details
          await new Promise((resolve) => setTimeout(resolve, 900));
          return true;
        }

        return false;
      },
      resetForm: () => {
        hasUserEditedRef.current = false;
        setAnswers({ ...DEFAULT_ANSWERS });
        dispatch(resetSaveFeeStructureStatus());
      },
    }));

    return (
      <Stack gap="lg">
        {/* Heading */}
        <Stack gap={2}>
          <Title fz={{ base: 18, lg: 22 }} className="form-step__title">
            Fee Structure
          </Title>
          <Text size="sm" c="dimmed">
            Proposed Fee Structure details
          </Text>
        </Stack>

        <Divider />

        {saveFeeStructureError && (
          <Alert
            color="red"
            title={saveFeeStructureError}
            withCloseButton
            onClose={() => dispatch(resetSaveFeeStructureStatus())}
          />
        )}

        {saveFeeStructureSuccess && (
          <Alert
            color="green"
            title={saveFeeStructureSuccess}
            withCloseButton
            onClose={() => dispatch(resetSaveFeeStructureStatus())}
          />
        )}

        <YesNoQuestions
          questions={feeQuestions}
          values={answers}
          onChange={handleQuestionChange}
        />
      </Stack>
    );
  }
);

FeeStructure.displayName = 'FeeStructure';

export default FeeStructure;
