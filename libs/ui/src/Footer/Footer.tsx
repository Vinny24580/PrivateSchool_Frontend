import React from 'react';
import {
  Anchor,
  Box,
  Container,
  Group,
  Text,
} from '@mantine/core';
import './Footer.css';

/* ---------- Page ---------- */

function SiteContainer({ children }: { children: React.ReactNode }) {
  return (
    <Container size={1280} px={{ base: 16, md: 44 }}>
      {children}
    </Container>
  );
}

export function Footer() {
  return (
    <React.Fragment>
      {/* Footer */}
      <Box component="footer" className="site-footer">
        <SiteContainer>
          <Group justify="space-between" gap="xs">
            <Text size="xs">
              © 2026 Department of School Education, Haryana
            </Text>
            <Group gap="sm">
              <Anchor href="#" className="site-footer__link">
                Accessibility
              </Anchor>
              <span className="top-bar__dot" />
              <Anchor href="#" className="site-footer__link">
                Terms &amp; Conditions
              </Anchor>
              <span className="top-bar__dot" />
              <Anchor href="#" className="site-footer__link">
                Contact
              </Anchor>
            </Group>
          </Group>
        </SiteContainer>
      </Box>
    </React.Fragment>
  );
}

export default Footer;
