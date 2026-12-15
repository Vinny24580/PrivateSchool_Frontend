import { Box, Button, Container, Group, Text } from '@mantine/core';
import './Topbar.css';

/* ---------- Page ---------- */
function SiteContainer({ children }: { children: React.ReactNode }) {
  return (
    <Container size={1280} px={{ base: 16, md: 44 }}>
      {children}
    </Container>
  );
}

export function Topbar() {
  return (
    <Box className="login-page">
      {/* Top accessibility bar */}
      <Box className="top-bar">
        <SiteContainer>
          <Group justify="space-between" gap="xs">
            <Group gap="sm" className="top-bar__text">
              <Text size="xs">Government of Haryana Official Portal</Text>
              {/* <span className="top-bar__dot" />
              <Text size="xs">Government of Haryana Official Portal</Text> */}
            </Group>
            <Group gap="xs">
              <Button
                variant="default"
                size="compact-xs"
                className="top-bar__btn"
              >
                A−
              </Button>
              <Button
                variant="default"
                size="compact-xs"
                className="top-bar__btn"
              >
                A
              </Button>
              <Button
                variant="default"
                size="compact-xs"
                className="top-bar__btn"
              >
                A+
              </Button>
              {/* <Button variant="default" size="compact-xs" className="top-bar__btn">
                <IconContrast size={14} />
              </Button> */}
              <Button
                variant="default"
                size="compact-xs"
                className="top-bar__btn"
              >
                हिन्दी
              </Button>
            </Group>
          </Group>
        </SiteContainer>
      </Box>
    </Box>
  );
}

export default Topbar;
