import { Divider, Flex, Select, Stack, Text } from '@mantine/core';

export interface YesNoQuestion {
  id: string;
  label: string;
  hint?: string;
}

/* Yes/No questions in a grey panel: question on the left, answer on the right */
export function YesNoQuestions({ questions }: { questions: YesNoQuestion[] }) {
  return (
    <Stack gap="sm" className="form-step__panel">
      {questions.map((q, index) => (
        <Stack key={q.id} gap="sm">
          {index > 0 && <Divider />}
          <Flex
            direction={{ base: 'column', sm: 'row' }}
            justify="space-between"
            align={{ base: 'stretch', sm: 'center' }}
            gap="sm"
          >
            <Stack gap={2}>
              <Text component="label" htmlFor={q.id} size="sm" fw={600}>
                {q.label}{' '}
                <Text component="span" c="red">
                  *
                </Text>
              </Text>
              {q.hint && (
                <Text size="xs" c="dimmed">
                  {q.hint}
                </Text>
              )}
            </Stack>
            <Select
              id={q.id}
              w={{ base: '100%', sm: 160 }}
              style={{ flexShrink: 0 }}
              data={['Yes', 'No']}
              defaultValue="No"
              allowDeselect={false}
            />
          </Flex>
        </Stack>
      ))}
    </Stack>
  );
}

export default YesNoQuestions;