import {
  Box,
  Breadcrumbs,
  Button,
  Container,
  Grid,
  Group,
  Paper,
  Progress,
  Stack,
  Text,
  ThemeIcon,
  Title,
  UnstyledButton,
} from '@mantine/core';
import { IconLock } from '@tabler/icons-react';
import { Link } from 'react-router-dom';
import type { FormStep } from '../../types/formStep';
import './ApplicationFormLayout.css';
import '../../styles/form-step.css';

/* ---------- Small shared pieces ---------- */
function SiteContainer({ children }: { children: React.ReactNode }) {
  return (
    <Container size={1280} px={{ base: 16, md: 44 }}>
      {children}
    </Container>
  );
}

/* ---------- Layout ---------- */
export function ApplicationFormLayout({
  breadcrumbs,
  title,
  note,
  steps,
  activeIndex,
  progress,
  isSaving = false,
  hasAppId = false,
  disabledStepKeys = [],
  onStepChange,
  onReset,
  onNext,
  children,
}: {
  breadcrumbs: string[];
  title: string;
  note?: string;
  steps: FormStep[];
  activeIndex: number;
  progress: number;
  isSaving?: boolean;
  hasAppId?: boolean;
  disabledStepKeys?: string[];
  onStepChange: (index: number) => void;
  onReset: () => void;
  onNext: () => void;
  children: React.ReactNode;
}) {
  return (
    <Box className="app-form">
      {/* Hero */}
      <Box component="section" className="app-form__hero">
        <SiteContainer>
          <Group justify="space-between" py={24} pb={64}>
            <Stack gap={4}>
              <Breadcrumbs separator="/" className="app-form__crumbs">
                {breadcrumbs.map((label, index) => (
                  <Text
                    key={label}
                    size="xs"
                    className={
                      index === breadcrumbs.length - 1
                        ? 'app-form__crumb app-form__crumb--current'
                        : 'app-form__crumb'
                    }
                  >
                    {label}
                  </Text>
                ))}
              </Breadcrumbs>
              <Title
                fz={{ base: 20, md: 24, lg: 26 }}
                className="app-form__title"
              >
                {title}
              </Title>
              {note && (
                <Text size="xs" className="app-form__note">
                  {note}
                </Text>
              )}
            </Stack>
            <Button
              component={Link}
              to="/applications"
              size="sm"
              className="app-form__hero-btn"
            >
              View All Applications
            </Button>
          </Group>
        </SiteContainer>
      </Box>

      {/* Body */}
      <Box
        component="section"
        className="app-form__body"
        pb={{ base: 32, lg: 48 }}
      >
        <SiteContainer>
          <Grid>
            {/* Left: progress + steps */}
            <Grid.Col span={{ base: 12, md: 3 }}>
              <Paper
                radius="lg"
                shadow="md"
                p="md"
                className="app-form__card app-form__sidebar"
              >
                <Stack gap="sm">
                  <Group justify="space-between">
                    <Text size="sm" fw={600} c="dimmed">
                      Progress
                    </Text>
                    <Text size="sm" fw={700} className="app-form__progress">
                      {progress}%
                    </Text>
                  </Group>
                  <Progress
                    value={progress}
                    size="sm"
                    className="app-form__bar"
                  />
                  <Stack gap={4} mt="xs">
                    {steps.map((step, index) => {
                      const isStepDisabled =
                        (index > 0 && !hasAppId) ||
                        disabledStepKeys.includes(step.key);

                      return (
                        <UnstyledButton
                          key={step.key}
                          disabled={isStepDisabled}
                          onClick={() => {
                            if (!isStepDisabled) {
                              onStepChange(index);
                            }
                          }}
                          className={
                            index === activeIndex
                              ? 'app-form__step app-form__step--active'
                              : 'app-form__step'
                          }
                          style={{
                            opacity: isStepDisabled ? 0.5 : 1,
                            cursor: isStepDisabled ? 'not-allowed' : 'pointer',
                          }}
                        >
                          <Group gap="sm" wrap="nowrap" justify="space-between">
                            <Group gap="sm" wrap="nowrap">
                              <ThemeIcon
                                size={26}
                                radius="md"
                                className="app-form__step-no"
                              >
                                <Text size="sm" fw={600}>
                                  {index + 1}
                                </Text>
                              </ThemeIcon>
                              <Text size="sm" fw={600}>
                                {step.label}
                              </Text>
                            </Group>
                            {isStepDisabled && (
                              <IconLock size={14} style={{ opacity: 0.7 }} />
                            )}
                          </Group>
                        </UnstyledButton>
                      );
                    })}
                  </Stack>
                </Stack>
              </Paper>
            </Grid.Col>

            {/* Right: the open step + actions */}
            <Grid.Col span={{ base: 12, md: 9 }}>
              <Paper radius="lg" shadow="md" className="app-form__card">
                <Box p={{ base: 'md', md: 'lg' }}>{children}</Box>
                <Group
                  justify="space-between"
                  px={{ base: 'md', md: 'lg' }}
                  py="md"
                  className="app-form__actions"
                >
                  <Group gap="sm">
                    <Button
                      component={Link}
                      to="/applications/new"
                      variant="default"
                      className="app-form__back"
                      disabled={isSaving}
                    >
                      Back to Applications
                    </Button>
                    <Button
                      variant="light"
                      onClick={onReset}
                      className="app-form__reset"
                      disabled={isSaving}
                    >
                      Reset
                    </Button>
                  </Group>
                  <Button onClick={onNext} variant="primary" loading={isSaving}>
                    Save and Next
                  </Button>
                </Group>
              </Paper>
            </Grid.Col>
          </Grid>
        </SiteContainer>
      </Box>
    </Box>
  );
}

export default ApplicationFormLayout;
