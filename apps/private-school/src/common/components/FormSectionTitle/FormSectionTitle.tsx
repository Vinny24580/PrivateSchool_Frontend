import { Group, Text, ThemeIcon } from '@mantine/core';
import './FormSectionTitle.css';

/* Lettered section heading used inside the forms: [A] General */
export function FormSectionTitle({
  letter,
  title,
}: {
  letter: string;
  title: string;
}) {
  return (
    <Group gap="xs" wrap="nowrap">
      <ThemeIcon size={24} radius="sm" className="form-section-title__letter">
        <Text size="xs" fw={600} inherit>
          {letter}
        </Text>
      </ThemeIcon>
      <Text fw={700} size="sm" className="form-section-title__text">
        {title}
      </Text>
    </Group>
  );
}

export default FormSectionTitle;
