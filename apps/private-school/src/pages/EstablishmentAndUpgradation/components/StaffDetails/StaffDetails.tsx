import {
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
import { genderOptions } from '../../data/options';
import { useStaffList, type StaffDraft } from '../../hooks/useStaffList';

/* Table columns: key in the row, header label, input type and placeholder */
const columns: {
  key: keyof StaffDraft;
  label: string;
  type: 'text' | 'date' | 'select' | 'number';
  placeholder: string;
}[] = [
  { key: 'name', label: 'Name', type: 'text', placeholder: 'Name' },
  { key: 'dob', label: 'Date of Birth', type: 'date', placeholder: 'dd/mm/yyyy' },
  { key: 'gender', label: 'Gender', type: 'select', placeholder: 'Please select' },
  { key: 'qualification', label: 'Qualification', type: 'text', placeholder: 'Qualification' },
  { key: 'designation', label: 'Designation', type: 'text', placeholder: 'Designation' },
  { key: 'subject', label: 'Subject', type: 'text', placeholder: 'Subject' },
  { key: 'salary', label: 'Salary', type: 'number', placeholder: 'Salary' },
];

/* One staff table with its own add / remove rows */
function StaffTable() {
  const { staff, draft, setField, addStaff, removeStaff } = useStaffList();

  return (
    <Table.ScrollContainer minWidth={1100}>
      <Table verticalSpacing="xs" withTableBorder>
        <Table.Thead>
          <Table.Tr>
            {columns.map((col) => (
              <Table.Th key={col.key}>
                {col.label}{' '}
                <Text component="span" c="red">
                  *
                </Text>
              </Table.Th>
            ))}
            <Table.Th w={120}>Action</Table.Th>
          </Table.Tr>
        </Table.Thead>

        <Table.Tbody>
          {/* Added rows */}
          {staff.map((member) => (
            <Table.Tr key={member.id}>
              {columns.map((col) => (
                <Table.Td key={col.key}>{member[col.key]}</Table.Td>
              ))}
              <Table.Td>
                <Button
                  color="red"
                  variant="light"
                  size="xs"
                  onClick={() => removeStaff(member.id)}
                >
                  Remove
                </Button>
              </Table.Td>
            </Table.Tr>
          ))}

          {/* Entry row */}
          <Table.Tr>
            {columns.map((col) => (
              <Table.Td key={col.key}>
                {col.type === 'date' && (
                  <DatePickerInput
                    placeholder={col.placeholder}
                    aria-label={col.label}
                    valueFormat="DD/MM/YYYY"
                    value={draft.dob || null}
                    onChange={(value) => setField('dob', value ?? '')}
                  />
                )}
                {col.type === 'select' && (
                  <Select
                    placeholder={col.placeholder}
                    aria-label={col.label}
                    data={genderOptions}
                    value={draft.gender || null}
                    onChange={(value) => setField('gender', value ?? '')}
                  />
                )}
                {col.type === 'number' && (
                  <NumberInput
                    placeholder={col.placeholder}
                    aria-label={col.label}
                    hideControls
                    value={draft[col.key]}
                    onChange={(value) => setField(col.key, String(value))}
                  />
                )}
                {col.type === 'text' && (
                  <TextInput
                    placeholder={col.placeholder}
                    aria-label={col.label}
                    value={draft[col.key]}
                    onChange={(event) =>
                      setField(col.key, event.currentTarget.value)
                    }
                  />
                )}
              </Table.Td>
            ))}
            <Table.Td>
              <Button color="green" variant="light" size="xs" onClick={addStaff}>
                Add
              </Button>
            </Table.Td>
          </Table.Tr>
        </Table.Tbody>
      </Table>
    </Table.ScrollContainer>
  );
}

/* Step 8 of Form-I: Staff Details */
function StaffDetails() {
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

      {/* A. Actual staff */}
      <Stack gap="md">
        <FormSectionTitle letter="A" title="Actual Staff Statement with Salary" />
        <Text size="sm" c="dimmed">
          Please fill the details and press the Add button
        </Text>
        <StaffTable />
      </Stack>

      {/* B. Proposed staff */}
      <Stack gap="md">
        <FormSectionTitle letter="B" title="Proposed Staff Statement with Salary" />
        <Text size="sm" c="dimmed">
          Please fill the details and press the Add button
        </Text>
        <StaffTable />
      </Stack>
    </Stack>
  );
}

export default StaffDetails;