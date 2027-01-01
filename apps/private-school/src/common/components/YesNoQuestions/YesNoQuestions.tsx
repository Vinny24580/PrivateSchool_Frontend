import { Divider, Flex, Select, Stack, Text } from '@mantine/core';

export interface YesNoQuestion {
  id: string;
  label: string;
  hint?: string;
}

export interface YesNoQuestionsProps {
  questions: YesNoQuestion[];
  values?: Record<string, string>;
  onChange?: (questionId: string, value: string) => void;
}

const normalizeSelectValue = (raw: string | undefined): 'Yes' | 'No' => {
  const v = (raw || '').trim().toLowerCase();
  if (v === 'yes' || v === '1' || v === 'true') return 'Yes';
  return 'No';
};

/* Yes/No questions in a grey panel: question on the left, answer on the right */
export function YesNoQuestions({
  questions,
  values,
  onChange,
}: YesNoQuestionsProps) {
  return (
    <Stack gap="sm" className="form-step__panel">
      {questions.map((q, index) => {
        const currentValue = normalizeSelectValue(values?.[q.id]);

        return (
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
                value={currentValue}
                onChange={(val) => {
                  const nextVal = normalizeSelectValue(val ?? 'No');
                  if (onChange) {
                    onChange(q.id, nextVal);
                  }
                }}
                allowDeselect={false}
              />
            </Flex>
          </Stack>
        );
      })}
    </Stack>
  );
}

export default YesNoQuestions;
