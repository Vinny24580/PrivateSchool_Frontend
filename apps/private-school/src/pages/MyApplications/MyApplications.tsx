import {
  Box,
  Button,
  Container,
  Group,
  Paper,
  SimpleGrid,
  Stack,
  Text,
  ThemeIcon,
  Title,
} from '@mantine/core';
import {
  IconArrowRight,
  IconChecks,
  IconCirclePlus,
  IconFileText,
  IconLoader,
  IconPencil,
} from '@tabler/icons-react';
import { Link } from 'react-router-dom';
import './MyApplications.css';
import { useEffect } from 'react';
import { useAppDispatch } from '../../redux/hooks';
import { fetchAllForm1Masters } from '../../redux/form1/form1Slice';

/* ---------- Static data ---------- */

const stats = [
  {
    key: 'drafts',
    label: 'Drafts',
    count: 431,
    icon: <IconPencil size={20} />,
  },
  {
    key: 'review',
    label: 'Under review',
    count: 122,
    icon: <IconLoader size={20} />,
  },
  {
    key: 'completed',
    label: 'Completed',
    count: 324,
    icon: <IconChecks size={20} />,
  },
];

/* ---------- Small shared pieces ---------- */

function SiteContainer({ children }: { children: React.ReactNode }) {
  return (
    <Container size={1280} px={{ base: 16, md: 44 }}>
      {children}
    </Container>
  );
}

/* ---------- Page ---------- */

export function MyApplications() {
  // const dispatch = useAppDispatch();

  // useEffect(() => {
  //   dispatch(fetchAllForm1Masters());
  // }, [dispatch]);
  return (
    <Box className="applications-page">
      <SiteContainer>
        <Stack gap="lg" py={{ base: 32, lg: 48 }}>
          {/* Heading */}
          <Stack gap={4}>
            <Title
              fz={{ base: 22, md: 26, lg: 28 }}
              className="applications-page__title"
            >
              My Applications
            </Title>
            <Text fz={{ base: 13, md: 14 }} c="dimmed">
              Track your applications and continue any saved drafts.
            </Text>
          </Stack>

          {/* Stats + apply card */}
          <SimpleGrid cols={{ base: 1, sm: 2, lg: 4 }} spacing="md">
            {stats.map((s) => (
              <Paper
                key={s.key}
                radius="md"
                withBorder
                p="md"
                className="applications-stat"
              >
                <Group gap="md" wrap="nowrap">
                  <ThemeIcon
                    size={44}
                    radius="md"
                    className={`applications-stat__icon applications-stat__icon--${s.key}`}
                  >
                    {s.icon}
                  </ThemeIcon>
                  <Stack gap={0}>
                    <Text
                      fz={{ base: 20, lg: 24 }}
                      lh={1.2}
                      className="applications-stat__count"
                    >
                      {s.count}
                    </Text>
                    <Text size="sm" c="dimmed">
                      {s.label}
                    </Text>
                  </Stack>
                </Group>
              </Paper>
            ))}

            <Paper
              component={Link}
              to="/applications/new"
              radius="md"
              p="md"
              className="applications-cta"
            >
              <Group justify="space-between" wrap="nowrap" h="100%">
                <Group gap="md" wrap="nowrap">
                  <ThemeIcon
                    size={44}
                    radius="md"
                    className="applications-cta__icon"
                  >
                    <IconCirclePlus size={22} />
                  </ThemeIcon>
                  <Stack gap={0}>
                    <Text
                      fw={600}
                      size="sm"
                      className="applications-cta__title"
                    >
                      Apply New Application
                    </Text>
                    <Text size="xs" className="applications-cta__text">
                      Choose an application and apply
                    </Text>
                  </Stack>
                </Group>
                <IconArrowRight size={18} />
              </Group>
            </Paper>
          </SimpleGrid>

          {/* Applications list (empty state) */}
          <Paper radius="lg" shadow="md" p="md" className="applications-list">
            <Stack
              align="center"
              gap="xs"
              py={{ base: 40, lg: 54 }}
              px="md"
              className="applications-empty"
            >
              <ThemeIcon
                size={64}
                radius="xl"
                className="applications-empty__icon"
              >
                <IconFileText size={28} />
              </ThemeIcon>
              <Title order={4} className="applications-empty__title">
                No applications yet
              </Title>
              <Text size="sm" c="dimmed" ta="center">
                Start with an application and it will appear here.
              </Text>
              <Button
                component={Link}
                to="/applications/new"
                mt="xs"
                leftSection={<IconCirclePlus size={18} />}
                // className="btn-primary"
                variant="primary"
              >
                Apply New Application
              </Button>
            </Stack>
          </Paper>
        </Stack>
      </SiteContainer>
    </Box>
  );
}

export default MyApplications;
