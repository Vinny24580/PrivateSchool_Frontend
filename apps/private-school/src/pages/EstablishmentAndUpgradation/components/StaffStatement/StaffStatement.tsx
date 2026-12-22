import {
  Divider,
  Flex,
  NumberInput,
  Select,
  SimpleGrid,
  Stack,
  Text,
  Title,
} from '@mantine/core';
import FormSectionTitle from '../../../../common/components/FormSectionTitle/FormSectionTitle';
import { yesNoOptions } from '../../data/options';

/* Yes/No questions of section A (question on the left, answer on the right) */
const staffQuestions = [
  {
    id: 'staff-same-pay-scale',
    label:
      'Whether pay scale would be same as provided in Appendix A attached with Haryana School Education Rule-2003',
  },
  {
    id: 'staff-rules-162',
    label: 'Rules & Regulations for staff under rule-162',
  },
];

/* Pay scale fields of section B */
const payScales = [
  { id: 'pay-head', label: 'Head of institution (Principal/Head Master)' },
  { id: 'pay-lecturer', label: 'Lecturer' },
  { id: 'pay-master', label: 'Master/Mistress' },
  { id: 'pay-teacher', label: 'Teacher (JBT/C&T/Language/PTI)' },
  {
    id: 'pay-non-teaching',
    label: 'Non-Teaching staff (Clerk/Lab assistant/Class IV)',
  },
];

/* Step 7 of Form-I: Staff Statement */
function StaffStatement() {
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
                <Select
                  id={q.id}
                  w={{ base: '100%', sm: 180 }}
                  style={{ flexShrink: 0 }}
                  placeholder="Please select"
                  data={yesNoOptions}
                />
              </Flex>
            </Stack>
          ))}
        </Stack>
      </Stack>

      {/* B. Pay scales */}
      <Stack gap="md">
        <FormSectionTitle letter="B" title="Pay Scales" />
        <Text size="sm" c="dimmed">
          If no, then specify pay scales
        </Text>
        <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="sm">
          {payScales.map((pay) => (
            <NumberInput
              key={pay.id}
              label={pay.label}
              defaultValue={0}
              hideControls
              withAsterisk
            />
          ))}
        </SimpleGrid>
      </Stack>
    </Stack>
  );
}

export default StaffStatement;