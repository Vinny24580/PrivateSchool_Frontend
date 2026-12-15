import {
  Accordion,
  Anchor,
  Box,
  Breadcrumbs,
  Button,
  Container,
  Divider,
  Grid,
  Group,
  Paper,
  Radio,
  Select,
  SimpleGrid,
  Stack,
  Text,
  TextInput,
  ThemeIcon,
  Title,
} from '@mantine/core';
import {
  IconArrowLeft,
  IconBuilding,
  IconMapPin,
  IconPhone,
  IconUser,
} from '@tabler/icons-react';
import './Signup.css';
import { Link } from 'react-router-dom';

/* ---------- Static data ---------- */

const steps = [
  'Personal Details',
  'Contact Details',
  'Address',
  'School category',
];

/* Replace with the districts coming from your API */
const districts = [
  'Ambala',
  'Bhiwani',
  'Charkhi Dadri',
  'Faridabad',
  'Fatehabad',
  'Gurugram',
  'Hisar',
  'Jhajjar',
  'Jind',
  'Kaithal',
  'Karnal',
  'Kurukshetra',
  'Mahendragarh',
  'Nuh',
  'Palwal',
  'Panchkula',
  'Panipat',
  'Rewari',
  'Rohtak',
  'Sirsa',
  'Sonipat',
  'Yamunanagar',
];

/* ---------- Small shared pieces ---------- */

function SiteContainer({ children }: { children: React.ReactNode }) {
  return (
    <Container size={1280} px={{ base: 16, md: 44 }}>
      {children}
    </Container>
  );
}

function FormSection({
  icon,
  title,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <Stack gap="md" p={{ base: 'sm', md: 'lg' }}>
      <Group gap="sm" wrap="nowrap">
        <ThemeIcon size={36} radius="md" className="signup-section__icon">
          {icon}
        </ThemeIcon>
        <Title fz={{ base: 15, lg: 16 }} className="signup-section__title">
          {title}
        </Title>
      </Group>
      {children}
    </Stack>
  );
}

function MobileInput({
  label,
  placeholder,
  withAsterisk,
}: {
  label: string;
  placeholder: string;
  withAsterisk?: boolean;
}) {
  return (
    <TextInput className='signup-form__pre'
      label={label}
      placeholder={placeholder}
      withAsterisk={withAsterisk}
      leftSectionWidth={50}
      leftSection={<span className="signup-form__prefix">+91</span>}
    />
  );
}

/* ---------- Page ---------- */

export function Signup() {
  return (
    <Box className="signup-page">
      {/* Hero */}
      <Box component="section" className="signup-hero">
        <SiteContainer>
          <Stack gap={4} pt={28} pb={64}>
            {/* <Breadcrumbs separator=">" className="signup-hero__crumbs">
              <Text size="xs">Signup</Text>
              <Text size="xs" className="signup-hero__current">
                New registration
              </Text>
            </Breadcrumbs> */}
            <Text size="xs" className="signup-hero__current">
              New registration
            </Text>
            <Title 
            // order={2} 
            fz={{ base: 20, lg: 24 }}
            className="signup-hero__heading">
              Register your school
            </Title>
            <Text size="sm" className="signup-hero__lead">
              Create your account to apply for establishment, recognition, NOC
              and review of recognition.
            </Text>
          </Stack>
        </SiteContainer>
      </Box>

      {/* Body */}
      <Box component="section" className="signup-body" pb={{base: 30 , lg: 48}}>
        <SiteContainer>
          <Grid align="flex-start">
            {/* Left: what we'll ask */}
            <Grid.Col span={{ base: 12, md: 3 }} visibleFrom='md'>
              <Paper radius="md" shadow="md" p="lg" className="signup-card">
                <Stack gap="md">
                  <Title order={5} className="signup-card__title">
                    What we&apos;ll ask
                  </Title>
                  {steps.map((label, index) => (
                    <Group key={label} gap="sm" wrap="nowrap">
                      <ThemeIcon
                        size={30}
                        radius="xl"
                        className="signup-steps__num"
                      >
                        <Text size="xs" fw={600} inherit>
                          {index + 1}
                        </Text>
                      </ThemeIcon>
                      <Text size="sm" fw={700}>
                        {label}
                      </Text>
                    </Group>
                  ))}
                </Stack>
              </Paper>
            </Grid.Col>

            {/* Right: registration form */}
            <Grid.Col span={{ base: 12, md: 9 }}>
              <Paper radius="md" shadow="md" className="signup-card">
                <Group
                  justify="space-between"
                  px={{ base: 'md', md: 'lg' }}
                  // py="md"
                  py={{ base: 'sm', md: 'md' }}
                >
                  <Title fz={{ base: 18, lg: 20 }} className="signup-card__title">
                    New registration
                  </Title>
                  <Text size="xs" c="dimmed">
                    <Text span c="red" inherit>
                      *
                    </Text>{' '}
                    Mandatory fields
                  </Text>
                </Group>

                <Divider />

                <FormSection
                  icon={<IconUser size={18} />}
                  title="Personal Details"
                >
                  <SimpleGrid cols={{ base: 1, sm: 3 }} spacing="md">
                    <TextInput
                      label="First name"
                      placeholder="First name"
                      withAsterisk
                      // radius={'md'}
                    />
                    <TextInput label="Middle name" placeholder="Middle name" />
                    <TextInput
                      label="Last name"
                      placeholder="Last name"
                      withAsterisk
                    />
                  </SimpleGrid>
                </FormSection>

                <Divider />

                <FormSection
                  icon={<IconPhone size={18} />}
                  title="Contact Details"
                >
                  <SimpleGrid cols={{ base: 1, sm: 3 }} spacing="md">
                    <MobileInput
                      label="Primary mobile"
                      placeholder="10-digit number"
                      withAsterisk
                    />
                    <MobileInput
                      label="Secondary mobile"
                      placeholder="Optional"
                    />
                    <TextInput
                      label="Email ID"
                      placeholder="name@example.com"
                      withAsterisk
                    />
                  </SimpleGrid>
                </FormSection>

                <Divider />

                <FormSection icon={<IconMapPin size={18} />} title="Address">
                  <SimpleGrid cols={{ base: 1, sm: 3 }} spacing="md">
                    <TextInput
                      label="Address line 1"
                      placeholder="House / building, street"
                      withAsterisk
                    />
                    <TextInput
                      label="Address line 2"
                      placeholder="Area / locality"
                    />
                    <TextInput label="Address line 3" placeholder="Landmark" />
                    <TextInput label="Country" defaultValue="India" disabled />
                    <TextInput label="State" placeholder="[State]" disabled />
                    <Select
                      label="District"
                      placeholder="Select district"
                      data={districts}
                      withAsterisk
                    />
                  </SimpleGrid>
                </FormSection>

                <Divider />

                <FormSection
                  icon={<IconBuilding size={18} />}
                  title="Does your school fall in the existing school category?"
                >
                  <Radio.Group defaultValue="no" >
                    {/* <Group gap="sm">
                      <Radio.Card value="yes" className="signup-choice" >
                        <Group gap="xs" wrap="nowrap">
                          <Radio.Indicator />
                          <Text size="sm">Yes</Text>
                        </Group>
                      </Radio.Card>
                      <Radio.Card value="no" className="signup-choice">
                        <Group gap="xs" wrap="nowrap">
                          <Radio.Indicator />
                          <Text size="sm">No</Text>
                        </Group>
                      </Radio.Card>
                    </Group> */}
                    <Group>
                      <Radio variant="light" label="Yes" value="yes" />
                      <Radio variant="light" label="No" value="no" />
                    </Group>
                  </Radio.Group>

                  <Accordion
                    classNames={{
                      item: 'signup-definition__item',
                      control: 'signup-definition__control',
                    }}
                  >
                    <Accordion.Item value="definition">
                      <Accordion.Control>
                        Definition of existing schools — click to read
                      </Accordion.Control>
                      <Accordion.Panel>
                        {/* Replace with the official definition */}
                        <Text size="sm">
                          Schools running in the state before 31.03.2007 as
                          temporarily recognised are deemed permitted under this
                          rule for recognition or upgradation.
                        </Text>
                      </Accordion.Panel>
                    </Accordion.Item>
                  </Accordion>
                </FormSection>

                {/* Actions */}
                <Group
                  justify="space-between"
                  px={{ base: 'md', md: 'lg' }}
                  py="md"
                  className="signup-actions"
                >
                  <Anchor
                    component={Link}
                    to="/"
                    size="sm"
                    className="signup-actions__back"
                  >
                    <IconArrowLeft size={16} />
                    Already registered? Sign in
                  </Anchor>
                  <Button size="md" className="btn-primary">
                    Register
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

export default Signup;
