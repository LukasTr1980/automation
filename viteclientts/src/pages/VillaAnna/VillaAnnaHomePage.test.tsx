// @vitest-environment jsdom

import { ThemeProvider } from '@mui/material/styles';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, expect, it, vi } from 'vitest';
import { SnackbarProvider } from '../../components/snackbar/SnackbarContext';
import theme from '../../theme';
import VillaAnnaHomePage from './VillaAnnaHomePage';

vi.mock('../../hooks/useCountdowns', () => ({ useCountdowns: () => ({ data: {} }) }));
vi.mock('../../hooks/useEventSource', () => ({ useEventSource: () => ({ reconnect: vi.fn() }) }));

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it('updates the timer heading across the mobile breakpoint and keeps the countdown link', async () => {
  // An iframe gives jsdom a resizable viewport with native media query change events.
  render(<iframe title="Testansicht" width="390" />);
  const frame = screen.getByTitle<HTMLIFrameElement>('Testansicht');
  const viewport = frame.contentWindow!;
  vi.stubGlobal('matchMedia', viewport.matchMedia.bind(viewport));

  const client = new QueryClient({ defaultOptions: { queries: { enabled: false } } });
  render(
    <ThemeProvider theme={theme}>
      <QueryClientProvider client={client}>
        <SnackbarProvider>
          <MemoryRouter>
            <VillaAnnaHomePage />
          </MemoryRouter>
        </SnackbarProvider>
      </QueryClientProvider>
    </ThemeProvider>,
  );

  const main = within(screen.getByRole('main'));
  const timer = main.getByRole('link', { name: /^Countdown / });
  expect(timer.getAttribute('href')).toBe('/countdown');

  frame.width = String(theme.breakpoints.values.sm);
  await within(timer).findByRole('heading', { name: 'Bewässerungs Timer' });
  expect(timer.getAttribute('href')).toBe('/countdown');

  frame.width = String(theme.breakpoints.values.sm - 1);
  await within(timer).findByRole('heading', { name: 'Countdown' });
});
