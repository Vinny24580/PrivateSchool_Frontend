import { Divider, Stack, Text, Title } from '@mantine/core';
import EntryTable, {
  type EntryColumn,
} from '../../../../common/components/EntryTable/EntryTable';
import FormSectionTitle from '../../../../common/components/FormSectionTitle/FormSectionTitle';

/* Fee columns shared by both tables */
const feeColumns: EntryColumn[] = [
  { key: 'totalStrength', label: 'Total Strength', type: 'number' },
  { key: 'admissionFees', label: 'Admission Fees (Per Student)', type: 'number', placeholder: 'Admission Fees' },
  { key: 'annualCharges', label: 'Annual Charges (Per Student)', type: 'number', placeholder: 'Annual Charges' },
  { key: 'tuitionFees', label: 'Tuition Fees (Per Student)', type: 'number', placeholder: 'Tuition Fees' },
  { key: 'otherFees', label: 'Any Other Fees (Per Student)', type: 'number', placeholder: 'Any Other Fees' },
];

const actualColumns: EntryColumn[] = [
  { key: 'class', label: 'Class' },
  ...feeColumns,
];

const proposedColumns: EntryColumn[] = [
  { key: 'class', label: 'Class' },
  { key: 'stream', label: 'Stream' },
  ...feeColumns,
];

/* Step 10 of Form-I: Fee Details */
function FeeDetails() {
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

      {/* A. Actual */}
      <Stack gap="md">
        <FormSectionTitle letter="A" title="Actual Student Strength and Fee Detail" />
        <Text size="sm" c="dimmed">
          Please fill the details and press the Add button
        </Text>
        <EntryTable columns={actualColumns} minWidth={1000} />
      </Stack>

      {/* B. Proposed */}
      <Stack gap="md">
        <FormSectionTitle letter="B" title="Proposed Student Strength and Fee Detail" />
        <Text size="sm" c="dimmed">
          Please fill the details and press the Add button
        </Text>
        <EntryTable columns={proposedColumns} minWidth={1100} />
      </Stack>
    </Stack>
  );
}

export default FeeDetails;