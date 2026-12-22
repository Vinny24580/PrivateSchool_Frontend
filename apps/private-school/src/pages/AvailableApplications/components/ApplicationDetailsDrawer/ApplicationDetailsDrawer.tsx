import {
  Badge,
  Box,
  Button,
  Drawer,
  Group,
  Paper,
  SimpleGrid,
  Stack,
  Text,
} from '@mantine/core';
import { IconArrowRight } from '@tabler/icons-react';
import { Link } from 'react-router-dom';

import './ApplicationDetailsDrawer.css';
import { ApplicationDetails } from '../../useApplicationDetails';

/* ---------- Small shared pieces ---------- */

function SectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <Group gap="xs" wrap="nowrap">
      <span className="details-drawer__bar" />
      <Text fw={700} size="sm" className="details-drawer__heading">
        {children}
      </Text>
    </Group>
  );
}

/* ---------- Drawer ---------- */

export function ApplicationDetailsDrawer({
  opened,
  onClose,
  tag,
  startTo,
  details,
  startLabel = 'Start filling application form',
  onStart,
}: {
  opened: boolean;
  onClose: () => void;
  tag: string;
  startTo: string;
  details: ApplicationDetails;
  startLabel?: string;
  onStart?: () => void;
}) {
  
  return (
    <Drawer
      overlayProps={{ backgroundOpacity: 0.5, blur: 4 }}
      opened={opened}
      onClose={onClose}
      position="right"
      size={560}
      padding={0}
      title={
        <Stack gap={6} align="flex-start" component="span">
          <Badge
            component="span"
            variant="light"
            radius="xl"
            tt="none"
            className="details-drawer__tag"
          >
            {tag}
          </Badge>
          <Text component="span" className="details-drawer__title">
            {details.title}
          </Text>
        </Stack>
      }
      classNames={{
        content: 'details-drawer',
        header: 'details-drawer__header',
        body: 'details-drawer__body',
      }}
    >
      {/* Scrolling content */}
      <Box className="details-drawer__scroll">
        <Stack gap="lg" p="md">
          {/* Quick facts */}
          <SimpleGrid cols={details.stats.length} spacing="sm">
            {details.stats.map((s) => (
              <Stack key={s.label} gap={0} className="details-drawer__stat">
                <Text
                  fw={700}
                  fz={{ base: 15, sm: 16 }}
                  className="details-drawer__stat-value"
                >
                  {s.value}
                </Text>
                <Text size="xs" c="dimmed">
                  {s.label}
                </Text>
              </Stack>
            ))}
          </SimpleGrid>

          {/* Required documents */}
          <Stack gap="sm">
            <SectionHeading>Required documents</SectionHeading>
            <Paper radius="md" withBorder className="details-drawer__docs">
              {details.documents.map((doc, index) => (
                <Group
                  key={doc.name}
                  gap="sm"
                  wrap="nowrap"
                  align="flex-start"
                  px="sm"
                  py="xs"
                  className="details-drawer__doc"
                >
                  <Text size="sm" fw={600} w={22} c="dimmed">
                    {index + 1}.
                  </Text>
                  <Group gap="xs" align="center">
                    <Text size="sm" c="dimmed">
                      {doc.name}
                    </Text>
                    {doc.optional && (
                      <Badge
                        variant="light"
                        radius="xl"
                        tt="none"
                        size="sm"
                        className="details-drawer__badge"
                      >
                        If applicable
                      </Badge>
                    )}
                  </Group>
                </Group>
              ))}
            </Paper>
          </Stack>

          {/* Application fees */}
          <Stack gap="sm">
            <SectionHeading>Application fees (INR)</SectionHeading>
            <SimpleGrid cols={{ base: 1, xs: 2 }} spacing="sm">
              {details.fees.map((f) => (
                <Paper
                  key={f.label}
                  radius="md"
                  withBorder
                  p="sm"
                  className="details-drawer__fee"
                >
                  <Text size="xs" c="dimmed">
                    {f.label}
                  </Text>
                  <Text fw={700} fz={18} className="details-drawer__fee-amount">
                    {f.amount}
                  </Text>
                </Paper>
              ))}
            </SimpleGrid>
          </Stack>
        </Stack>
      </Box>

      {/* Actions (always visible at the bottom of the drawer) */}
      <Group
        justify="flex-end"
        gap="sm"
        p="md"
        className="details-drawer__footer"
      >
        <Button
          variant="default"
          onClick={onClose}
          className="details-drawer__close"
        >
          Close
        </Button>
        <Button
          component={Link}
          to={startTo}
          onClick={onStart}
          rightSection={<IconArrowRight size={16} />}
          // className="btn-primary"
          variant='primary'
        >
          {startLabel}
        </Button>
      </Group>
    </Drawer>
  );
}

export default ApplicationDetailsDrawer;
