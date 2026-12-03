import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AppRoutes } from '../app/App';
import { WorkspaceSessionProvider } from '../app/WorkspaceSessionContext';
import { DEMO_USERS } from '../data/fixtures';
import { STORAGE_KEYS } from '../data/sessionRepository';
import { invalidateTasksCache } from '../data/tasksRepository';
import { invalidateTechnicalLibraryCache } from '../data/technicalLibraryRepository';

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

function renderAppAt(initialPath: string) {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <WorkspaceSessionProvider>
        <AppRoutes />
      </WorkspaceSessionProvider>
    </MemoryRouter>,
  );
}

function mockMatchMedia(matchesDesktopXl: boolean) {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    configurable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches:
        query === '(min-width: 1280px)'
          ? matchesDesktopXl
          : query === '(max-width: 1023px)'
            ? !matchesDesktopXl
            : false,
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
}

describe('Phase 08.6 · R-15 — Responsive Mobile & Tablet Experience (Tasks, Team, Library, Reports)', () => {
  const originalMatchMedia = window.matchMedia;

  beforeEach(() => {
    window.localStorage.clear();
    invalidateTasksCache();
    invalidateTechnicalLibraryCache();
  });

  afterEach(() => {
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      configurable: true,
      value: originalMatchMedia,
    });
    vi.restoreAllMocks();
  });

  it('provides accessible mobile column tabs (role="tablist") on TaskBoardView with >= 44px targets', async () => {
    seedDemoSession(0, 'pt');
    const user = userEvent.setup();

    renderAppAt('/workspace/tasks');

    // Switch to Board view
    const boardToggle = await screen.findByRole('button', { name: /Quadro/i });
    await user.click(boardToggle);

    const tablist = await screen.findByTestId('tasks-board-mobile-tabs');
    expect(tablist).toHaveAttribute('role', 'tablist');

    const pendingTab = within(tablist).getByTestId(
      'tasks-board-mobile-tab-pending',
    );
    const inProgressTab = within(tablist).getByTestId(
      'tasks-board-mobile-tab-in_progress',
    );
    const completedTab = within(tablist).getByTestId(
      'tasks-board-mobile-tab-completed',
    );

    expect(pendingTab).toHaveAttribute('aria-selected', 'true');
    expect(pendingTab.className).toContain('min-h-[44px]');
    expect(screen.getByTestId('tasks-board-column-pending')).toHaveAttribute(
      'data-mobile-active',
      'true',
    );
    expect(
      screen.getByTestId('tasks-board-column-in_progress'),
    ).toHaveAttribute('data-mobile-active', 'false');

    // Switch to "Em curso" tab
    await user.click(inProgressTab);
    expect(inProgressTab).toHaveAttribute('aria-selected', 'true');
    expect(pendingTab).toHaveAttribute('aria-selected', 'false');
    expect(
      screen.getByTestId('tasks-board-column-in_progress'),
    ).toHaveAttribute('data-mobile-active', 'true');
    expect(screen.getByTestId('tasks-board-column-pending')).toHaveAttribute(
      'data-mobile-active',
      'false',
    );

    // Switch to "Concluído" tab
    await user.click(completedTab);
    expect(completedTab).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByTestId('tasks-board-column-completed')).toHaveAttribute(
      'data-mobile-active',
      'true',
    );
  });

  it('opens Technical Library detail sheet immediately as an accessible modal drawer on < xl with Escape & focus restore, and enforces >= 44px touch targets', async () => {
    mockMatchMedia(false);
    seedDemoSession(0, 'pt');
    const user = userEvent.setup();

    renderAppAt('/workspace/library');

    const card = await screen.findByTestId('tech-ref-card-tech-mat-001');
    const inspectBtn = within(card).getByRole('button', {
      name: /Ficha completa/i,
    });
    const projectLink = within(card).getByRole('link', { name: /OA-26-101/i });

    expect(inspectBtn.className).toContain('min-h-[44px]');
    expect(projectLink.className).toContain('min-h-[44px]');

    await user.click(inspectBtn);

    const dialog = await screen.findByRole('dialog');
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(dialog).toHaveAttribute(
      'data-testid',
      'technical-reference-detail-panel',
    );
    expect(dialog).toHaveAttribute('data-detail-mode', 'modal');
    expect(dialog).toHaveTextContent('MAT-001');

    // Every interactive link/button in the detail panel meets >= 44px minimum target
    const panelLinks = within(dialog).getAllByRole('link');
    expect(panelLinks.length).toBeGreaterThanOrEqual(2);
    for (const link of panelLinks) {
      expect(link.className).toContain('min-h-[44px]');
    }

    // Pressing Escape dismisses modal and restores focus to opener
    await user.keyboard('{Escape}');
    expect(
      screen.queryByTestId('technical-reference-detail-panel'),
    ).not.toBeInTheDocument();
    expect(document.activeElement).toBe(inspectBtn);
  });

  it('renders quick collaborator selector bar on TeamPage and updates selected profile cleanly in PT and EN', async () => {
    seedDemoSession(0, 'en');
    const user = userEvent.setup();

    renderAppAt('/workspace/team');

    const quickBar = await screen.findByTestId('team-quick-bar');
    const select = within(quickBar).getByLabelText(/Selected collaborator/i);
    const jumpLink = within(quickBar).getByRole('link', {
      name: /Jump to profile/i,
    });

    expect(jumpLink).toHaveAttribute('href', '#team-member-detail');
    expect(jumpLink.className).toContain('min-h-[44px]');

    await user.selectOptions(select, DEMO_USERS[1].id);
    expect(screen.getByTestId('team-member-detail')).toHaveTextContent(
      DEMO_USERS[1].name,
    );
  });

  it('renders responsive mobile department cards alongside desktop table on ReportsPage preserving honest 0 for ADM/RHU', async () => {
    seedDemoSession(0, 'pt');

    renderAppAt('/workspace/reports');

    const mobileCards = await screen.findByTestId('reports-departments-cards');
    const desktopTable = screen.getByTestId('reports-departments-table');

    const cardItems = within(mobileCards).getAllByRole('listitem');
    expect(cardItems).toHaveLength(9);

    const admCard = cardItems.find((el) => el.textContent?.includes('ADM'));
    const rhuCard = cardItems.find((el) => el.textContent?.includes('RHU'));
    expect(admCard).toBeDefined();
    expect(rhuCard).toBeDefined();
    expect(admCard).toHaveTextContent('0/0/0');
    expect(rhuCard).toHaveTextContent('0/0/0');

    // Every department card link meets >= 44px target
    const cardLinks = within(mobileCards).getAllByRole('link');
    expect(cardLinks).toHaveLength(9);
    for (const link of cardLinks) {
      expect(link.className).toContain('min-h-[44px]');
    }

    // Desktop table remains intact with all 9 rows
    expect(within(desktopTable).getAllByRole('row')).toHaveLength(10); // 1 header + 9 departments
  });
});
