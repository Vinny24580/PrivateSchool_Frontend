import {
  Badge,
  Box,
  Button,
  Container,
  Divider,
  Group,
  Paper,
  SimpleGrid,
  Stack,
  Text,
  ThemeIcon,
  Title,
} from '@mantine/core';
import {
  IconBuilding,
  IconFileCheck,
  IconListCheck,
  IconShieldCheck,
} from '@tabler/icons-react';
import { Fragment, useState } from 'react';
import { Link } from 'react-router-dom';
import './AvailableApplications.css';
import ApplicationDetailsDrawer from './components/ApplicationDetailsDrawer/ApplicationDetailsDrawer';
import { applicationDetails } from './useApplicationDetails';

/* ---------- Static data ---------- */

const applications = [
  {
    key: 'form-1',
    tag: 'Form-I',
    title: 'Establishment / Upgradation of Private School',
    description: 'Set up a new school or upgrade an existing one',
    meta: ['11 documents', 'PDF (up to 30 MB)', 'Fees from ₹1,500'],
    to: '/applications/form-1',
    icon: <IconBuilding size={20} />,
  },
  {
    key: 'form-2',
    tag: 'Form-II',
    title: 'Recognition of Private School',
    description: 'Apply for recognition once conditions are met',
    meta: ['19 documents', 'PDF (up to 30 MB)', 'Fees from ₹1,500'],
    to: '/applications/form-2',
    icon: <IconShieldCheck size={20} />,
  },
  {
    key: 'noc',
    tag: 'NOC',
    title: 'Issuance of No Objection Certificate',
    description: 'Request an NOC for affiliation or board requirements',
    note: 'Documents and fees in details',
    to: '/applications/noc',
    icon: <IconFileCheck size={20} />,
  },
  {
    key: 'review',
    tag: 'Review',
    title: 'Review of Recognition',
    description: 'Periodic review of your school’s recognition',
    note: 'Documents and fees in details',
    to: '/applications/review',
    icon: <IconListCheck size={20} />,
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

export function AvailableApplications() {
  // Drawer state: `opened` toggles the drawer, `activeKey` remembers which
  // application it shows (kept after closing so the slide-out animation
  // doesn't change the content).
  const [opened, setOpened] = useState(false);
  const [activeKey, setActiveKey] = useState(applications[0].key);
  const active =
    applications.find((a) => a.key === activeKey) ?? applications[0];

  console.log(applicationDetails);
  return (
    <Box className="available-page">
      <SiteContainer>
        <Stack gap="lg" py={{ base: 32, lg: 48 }}>
          {/* Heading */}
          <Group justify="space-between" align="flex-start">
            <Stack gap={4}>
              <Title
                fz={{ base: 22, md: 26, lg: 28 }}
                className="available-page__title"
              >
                Available Applications
              </Title>
              <Text fz={{ base: 13, md: 14 }} c="dimmed">
                Choose an application to apply right away or view its details
                first to see the required documents and fees.
              </Text>
            </Stack>
            <Button
              component={Link}
              to="/applications"
              size="sm"
              className="available-page__back"
            >
              Back to List
            </Button>
          </Group>

          {/* Application cards */}
          <SimpleGrid cols={{ base: 1, md: 2 }} spacing="md">
            {applications.map((a) => (
              <Paper
                key={a.key}
                radius="md"
                shadow="md"
                p={{ base: 'md', lg: 'lg' }}
                className={`available-card available-card--${a.key}`}
              >
                <Stack gap="xs">
                  <Group justify="space-between" align="flex-start">
                    <ThemeIcon
                      size={42}
                      radius="md"
                      className={`available-card__icon available-card__icon--${a.key}`}
                    >
                      {a.icon}
                    </ThemeIcon>
                    <Badge
                      variant="light"
                      radius="xl"
                      tt="none"
                      className="available-card__tag"
                    >
                      {a.tag}
                    </Badge>
                  </Group>

                  <Stack gap={2} mt="xs">
                    <Title
                      fz={{ base: 16, lg: 18 }}
                      className="available-card__title"
                    >
                      {a.title}
                    </Title>
                    <Text size="sm" c="dimmed">
                      {a.description}
                    </Text>
                  </Stack>

                  <Divider my={{ base: 2, md: 3 }} />

                  {a.meta ? (
                    <Group gap="xs">
                      {a.meta.map((item, index) => (
                        <Fragment key={item}>
                          {index > 0 && (
                            <span className="available-card__dot" />
                          )}
                          <Text size="sm" c="dimmed">
                            {item}
                          </Text>
                        </Fragment>
                      ))}
                    </Group>
                  ) : (
                    <Text size="sm" c="dimmed">
                      {a.note}
                    </Text>
                  )}

                  <Group gap="sm" mt="xs">
                    <Button
                      component={Link}
                      to={a.to}
                      // className="btn-primary"
                      variant="primary"
                    >
                      Apply now
                    </Button>
                    <Button
                      onClick={() => {
                        setActiveKey(a.key);
                        setOpened(true);
                      }}
                      variant="default"
                      className="available-card__details"
                    >
                      View details
                    </Button>
                  </Group>
                </Stack>
              </Paper>
            ))}
          </SimpleGrid>
        </Stack>
      </SiteContainer>

      {/* Always mounted, so Mantine's slide-in / slide-out transition runs */}
      <ApplicationDetailsDrawer
        opened={opened}
        onClose={() => setOpened(false)}
        tag={active.tag}
        startTo={active.to}
        details={applicationDetails[active.key]}
      />
    </Box>
  );
}

export default AvailableApplications;
