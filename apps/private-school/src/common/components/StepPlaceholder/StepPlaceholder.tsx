import { Stack, Text, Title } from '@mantine/core';

/* Shown for steps that are not built yet. Delete once every step exists. */
export function StepPlaceholder({ title }: { title: string }) {
  return (
    <Stack gap={4}>
      <Title order={3} c="var(--p-navy)">
        {title}
      </Title>
      <Text size="sm" c="dimmed">
        This section will be added here.
      </Text>
    </Stack>
  );
}

export default StepPlaceholder;
