import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { AppRoutes } from '../app/App';
import { WorkspaceSessionProvider } from '../app/WorkspaceSessionContext';
import { DEMO_USERS } from '../data/fixtures';
import { STORAGE_KEYS } from '../data/sessionRepository';
import {
  loadOnboardingState,
  ONBOARDING_STORAGE_KEY,
} from '../features/onboarding/onboardingState';

function seedDemoSession(userIndex = 0, language: 'pt' | 'en' = 'pt') {
  const user = DEMO_USERS[userIndex];
  window.localStorage.setItem(
    STORAGE_KEYS.SESSION,
    JSON.stringify({
      userId: user.id,
      role: user.role,
      authenticatedAt: '2026-12-01T09:00:00.000Z',
      mode: 'local-demo',
    }),
  );
  window.localStorage.setItem(
    STORAGE_KEYS.PREFERENCES,
    JSON.stringify({
      language,
      skipWelcomeOnLogin: false,
      reduceMotionOverride: 'system',
      updatedAt: '2026-12-01T09:00:00.000Z',
    }),
  );
  return user;
}

function renderWorkspaceApp(initialPath = '/workspace') {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <WorkspaceSessionProvider>
        <AppRoutes />
      </WorkspaceSessionProvider>
    </MemoryRouter>,
  );
}

describe('Phase 08.6 (08-6-ONBOARDING-01 / R-15) — Optional Native O+A Onboarding Guide', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('shows a non-blocking editorial banner on first visit without auto-opening a modal, navigates all 4 steps, completes, and persists across reload', async () => {
    const user = userEvent.setup();
    seedDemoSession(0, 'pt');

    const { unmount } = renderWorkspaceApp('/workspace');

    // Non-blocking banner is visible; modal does NOT auto-open
    const banner = await screen.findByTestId('workspace-onboarding-banner');
    expect(banner).toBeInTheDocument();
    expect(screen.queryByTestId('onboarding-guide-dialog')).not.toBeInTheDocument();

    // Start 4-step interactive guide
    await user.click(
      within(banner).getByRole('button', { name: /Iniciar guia \(4 passos\)/i }),
    );
    const dialog = await screen.findByTestId('onboarding-guide-dialog');
    expect(dialog).toHaveAttribute('role', 'dialog');
    expect(dialog).toHaveAttribute('aria-modal', 'true');

    // Step 1: 11 studio plates + active profile lens (DIR-01)
    expect(within(dialog).getByText('01 / 04')).toBeInTheDocument();
    expect(within(dialog).getByTestId('onboarding-role-tip')).toHaveTextContent(
      /DIR-01/i,
    );
    const prevBtn = within(dialog).getByRole('button', { name: /Anterior/i });
    expect(prevBtn).toBeDisabled();

    // Advance to Step 2 -> Step 3 -> Step 4, and verify Previous works
    await user.click(within(dialog).getByRole('button', { name: /Seguinte/i }));
    expect(within(dialog).getByText('02 / 04')).toBeInTheDocument();
    expect(
      within(dialog).getByRole('heading', { name: /Ctrl\+K/i }),
    ).toBeInTheDocument();

    await user.click(within(dialog).getByRole('button', { name: /Anterior/i }));
    expect(within(dialog).getByText('01 / 04')).toBeInTheDocument();

    await user.click(within(dialog).getByRole('button', { name: /Seguinte/i }));
    await user.click(within(dialog).getByRole('button', { name: /Seguinte/i }));
    expect(within(dialog).getByText('03 / 04')).toBeInTheDocument();

    await user.click(within(dialog).getByRole('button', { name: /Seguinte/i }));
    expect(within(dialog).getByText('04 / 04')).toBeInTheDocument();

    // Finish persists status: 'completed' and hides both dialog and banner
    await user.click(within(dialog).getByRole('button', { name: /Concluir/i }));
    await waitFor(() => {
      expect(
        screen.queryByTestId('onboarding-guide-dialog'),
      ).not.toBeInTheDocument();
    });
    expect(
      screen.queryByTestId('workspace-onboarding-banner'),
    ).not.toBeInTheDocument();
    expect(loadOnboardingState().status).toBe('completed');

    // Reload persistence: banner does not repeat automatically
    unmount();
    renderWorkspaceApp('/workspace');
    await screen.findByRole('heading', {
      name: /Bom dia, Helena Mondlane|Boa tarde, Helena Mondlane|Boa noite, Helena Mondlane/i,
    });
    expect(
      screen.queryByTestId('workspace-onboarding-banner'),
    ).not.toBeInTheDocument();
  });

  it('persists dismissal from banner or Escape key and never repeats until restarted in Settings or cleared via global demo reset', async () => {
    const user = userEvent.setup();
    seedDemoSession(2, 'pt'); // ARQ-03

    const { unmount } = renderWorkspaceApp('/workspace');

    const banner = await screen.findByTestId('workspace-onboarding-banner');
    await user.click(
      within(banner).getByRole('button', { name: /Iniciar guia \(4 passos\)/i }),
    );
    expect(
      await screen.findByTestId('onboarding-guide-dialog'),
    ).toBeInTheDocument();

    // Escape dismisses dialog & marks dismissed in localStorage
    await user.keyboard('{Escape}');
    await waitFor(() => {
      expect(
        screen.queryByTestId('onboarding-guide-dialog'),
      ).not.toBeInTheDocument();
    });
    expect(loadOnboardingState().status).toBe('dismissed');
    expect(
      screen.queryByTestId('workspace-onboarding-banner'),
    ).not.toBeInTheDocument();

    // Restart from Settings (/workspace/settings) opens the 4-step dialog immediately
    unmount();
    renderWorkspaceApp('/workspace/settings');
    await screen.findByRole('heading', {
      name: /Configuração local do ambiente demonstrativo/i,
    });
    expect(screen.getByTestId('settings-onboarding-status')).toHaveTextContent(
      /Ignorado/i,
    );

    await user.click(
      screen.getByRole('button', { name: /Reativar guia introdutório/i }),
    );
    expect(
      await screen.findByTestId('onboarding-guide-dialog'),
    ).toBeInTheDocument();

    // Dismiss again, then run global reset -> removes oa_workspace_onboarding_v1
    await user.keyboard('{Escape}');
    await waitFor(() => {
      expect(
        screen.queryByTestId('onboarding-guide-dialog'),
      ).not.toBeInTheDocument();
    });
    expect(window.localStorage.getItem(ONBOARDING_STORAGE_KEY)).not.toBeNull();

    await user.click(
      screen.getByRole('button', { name: /Repor dados demo/i }),
    );
    expect(window.localStorage.getItem(ONBOARDING_STORAGE_KEY)).toBeNull();
    expect(loadOnboardingState().status).toBe('pending');
  });

  it('supports full English (EN) parity across banner, 4-step dialog (with Milan base), and Settings restart control', async () => {
    const user = userEvent.setup();
    seedDemoSession(1, 'en'); // PM-02 (Milão -> Milan in EN)

    renderWorkspaceApp('/workspace/settings');

    const banner = await screen.findByTestId('workspace-onboarding-banner');
    expect(
      within(banner).getByRole('button', { name: /Start guide \(4 steps\)/i }),
    ).toBeInTheDocument();

    // Settings exposes English restart control
    expect(
      screen.getByRole('button', { name: /Restart studio guide/i }),
    ).toBeInTheDocument();

    await user.click(
      within(banner).getByRole('button', { name: /Start guide \(4 steps\)/i }),
    );
    const dialog = await screen.findByTestId('onboarding-guide-dialog');
    expect(within(dialog).getByText(/Step 1 of 4/i)).toBeInTheDocument();
    expect(within(dialog).getByTestId('onboarding-role-tip')).toHaveTextContent(
      /Milan/i,
    );

    await user.click(within(dialog).getByRole('button', { name: /Dismiss/i }));
    await waitFor(() => {
      expect(
        screen.queryByTestId('onboarding-guide-dialog'),
      ).not.toBeInTheDocument();
    });
    expect(screen.getByTestId('settings-onboarding-status')).toHaveTextContent(
      /Dismissed/i,
    );
  });
});
