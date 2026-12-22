import { Divider, Stack, Text, Title } from '@mantine/core';
import YesNoQuestions from '../../../../common/components/YesNoQuestions/YesNoQuestions';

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

/* Step 9 of Form-I: Fee Structure */
function FeeStructure() {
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

      <YesNoQuestions questions={feeQuestions} />
    </Stack>
  );
}

export default FeeStructure;
