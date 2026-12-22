import { useState } from 'react';
import {
  Button,
  Divider,
  FileButton,
  Flex,
  Group,
  Stack,
  Text,
  Title,
} from '@mantine/core';
import { IconFileTypePdf, IconUpload } from '@tabler/icons-react';
import { enclosureList } from '../../data/options';

/* One document row: title on the left, attachment button on the right */
function EnclosureRow({ index, title }: { index: number; title: string }) {
  const [file, setFile] = useState<File | null>(null);

  return (
    <Flex
      className="form-step__panel"
      direction={{ base: 'column', sm: 'row' }}
      justify="space-between"
      align={{ base: 'flex-start', sm: 'center' }}
      gap="sm"
    >
      <Group gap="sm" wrap="nowrap" align="flex-start">
        <IconFileTypePdf
          size={26}
          color="var(--mantine-color-green-7)"
          style={{ flexShrink: 0 }}
        />
        <Text size="sm" fw={600}>
          {index}. {title}{' '}
          <Text component="span" c="red">
            *
          </Text>
        </Text>
      </Group>

      <Stack gap={4} w={{ base: '100%', sm: 190 }} style={{ flexShrink: 0 }}>
        <FileButton onChange={setFile} accept="application/pdf">
          {(props) => (
            <Button
              {...props}
              color="green"
              variant="light"
              leftSection={<IconUpload size={16} />}
            >
              Attachment
            </Button>
          )}
        </FileButton>
        <Text size="xs" c="dimmed" truncate="end" title={file?.name}>
          {file ? file.name : 'Size: 1KB to 30MB · Formats: pdf'}
        </Text>
      </Stack>
    </Flex>
  );
}

/* Step 11 of Form-I: Enclosures */
function Enclosures() {
  return (
    <Stack gap="lg">
      {/* Heading */}
      <Stack gap={2}>
        <Title fz={{ base: 18, lg: 22 }} className="form-step__title">
          Enclosures
        </Title>
        <Text size="sm" c="dimmed">
          Attach the required documents (PDF, 1KB to 30MB)
        </Text>
      </Stack>

      <Divider />

      <Stack gap="sm">
        {enclosureList.map((title, i) => (
          <EnclosureRow key={title} index={i + 1} title={title} />
        ))}
      </Stack>
    </Stack>
  );
}

export default Enclosures;
