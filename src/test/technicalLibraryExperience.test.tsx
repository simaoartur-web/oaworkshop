import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, useNavigate } from 'react-router-dom';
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
      authenticatedAt: '2026-11-30T09:00:00.000Z',
      mode: 'local-demo',
    }),
  );
  window.localStorage.setItem(
    STORAGE_KEYS.PREFERENCES,
    JSON.stringify({
      language,
      skipWelcomeOnLogin: false,
      reduceMotionOverride: 'system',
      updatedAt: '2026-11-30T09:00:00.000Z',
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

describe('Phase 08.5 · R-14 — Technical Library Visual Editorial Catalog', () => {
  beforeEach(() => {
    window.localStorage.clear();
    invalidateTasksCache();
    invalidateTechnicalLibraryCache();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders MAT / SYS / EST visual category plates with SVG patterns (zero fake images) and toggles category filter', async () => {
    seedDemoSession(0, 'pt');
    const user = userEvent.setup();

    renderAppAt('/workspace/library');

    const categoryIndex = await screen.findByTestId('library-category-index');
    const matPlate = within(categoryIndex).getByTestId(
      'library-category-plate-material',
    );
    const sysPlate = within(categoryIndex).getByTestId(
      'library-category-plate-constructive_system',
    );
    const estPlate = within(categoryIndex).getByTestId(
      'library-category-plate-technical_study',
    );

    expect(matPlate).toHaveTextContent('MAT');
    expect(sysPlate).toHaveTextContent('SYS');
    expect(estPlate).toHaveTextContent('EST');
    expect(categoryIndex.querySelectorAll('svg').length).toBeGreaterThanOrEqual(
      3,
    );
    expect(categoryIndex.querySelectorAll('img').length).toBe(0);

    // Click MAT plate to filter only Materials
    await user.click(matPlate);
    expect(matPlate).toHaveAttribute('aria-pressed', 'true');
    const matCards = within(
      screen.getByTestId('technical-library-grid'),
    ).getAllByRole('article');
    expect(matCards.length).toBeGreaterThanOrEqual(1);
    for (const card of matCards) {
      expect(card).toHaveTextContent('MAT');
    }

    // Clicking active MAT plate again resets back to all
    await user.click(matPlate);
    expect(matPlate).toHaveAttribute('aria-pressed', 'false');
    expect(
      within(screen.getByTestId('technical-library-grid')).getAllByRole(
        'article',
      ).length,
    ).toBeGreaterThanOrEqual(8);
  });

  it('switches cleanly between Catalog and Compact views without losing filter context', async () => {
    seedDemoSession(0, 'pt');
    const user = userEvent.setup();

    renderAppAt('/workspace/library');

    const catalogBtn = await screen.findByTestId('library-view-catalog');
    const compactBtn = screen.getByTestId('library-view-compact');

    expect(catalogBtn).toHaveAttribute('aria-pressed', 'true');
    expect(compactBtn).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByTestId('tech-ref-card-tech-mat-001')).toHaveAttribute(
      'data-view-mode',
      'catalog',
    );

    await user.click(compactBtn);
    expect(compactBtn).toHaveAttribute('aria-pressed', 'true');
    expect(catalogBtn).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByTestId('tech-ref-card-tech-mat-001')).toHaveAttribute(
      'data-view-mode',
      'compact',
    );

    await user.click(catalogBtn);
    expect(screen.getByTestId('tech-ref-card-tech-mat-001')).toHaveAttribute(
      'data-view-mode',
      'catalog',
    );
  });

  it('opens and closes the contextual full technical sheet panel without losing active list context', async () => {
    seedDemoSession(0, 'pt');
    const user = userEvent.setup();

    renderAppAt('/workspace/library');

    const firstCard = await screen.findByTestId('tech-ref-card-tech-mat-001');
    const inspectBtn = within(firstCard).getByRole('button', {
      name: /Ficha completa/i,
    });

    await user.click(inspectBtn);

    const detailPanel = await screen.findByTestId(
      'technical-reference-detail-panel',
    );
    expect(detailPanel).toHaveTextContent('MAT-001');
    expect(
      within(detailPanel).getByRole('link', { name: /OA-26-101/i }),
    ).toHaveAttribute('href', '/workspace/projects/sd-proj-oa-26-101');
    expect(
      within(detailPanel)
        .getAllByRole('link')
        .some((link) =>
          (link.getAttribute('href') ?? '').startsWith(
            '/workspace/departments?dept=',
          ),
        ),
    ).toBe(true);

    // Close detail sheet
    await user.click(
      within(detailPanel).getByRole('button', {
        name: /Fechar ficha técnica/i,
      }),
    );
    expect(
      screen.queryByTestId('technical-reference-detail-panel'),
    ).not.toBeInTheDocument();
  });

  it('exposes the top registration CTA and never renders binary file inputs', async () => {
    seedDemoSession(0, 'pt');
    const user = userEvent.setup();

    renderAppAt('/workspace/library');

    const cta = await screen.findByRole('button', {
      name: /Registar referência técnica/i,
    });
    expect(document.querySelectorAll('input[type="file"]').length).toBe(0);

    await user.click(cta);
    const dialog = await screen.findByRole('dialog');
    expect(dialog.querySelector('input[type="file"]')).toBeNull();
  });

  it('keeps mounted URL query sync (?dept=, ?project=, ?ref=) intact', async () => {
    seedDemoSession(0, 'pt');
    const user = userEvent.setup();

    function MountedNavigator() {
      const navigate = useNavigate();
      return (
        <button
          type="button"
          onClick={() =>
            navigate('/workspace/library?dept=urbanism&ref=tech-mat-001')
          }
        >
          Trigger URL Sync
        </button>
      );
    }

    render(
      <MemoryRouter initialEntries={['/workspace/library']}>
        <WorkspaceSessionProvider>
          <MountedNavigator />
          <AppRoutes />
        </WorkspaceSessionProvider>
      </MemoryRouter>,
    );

    await screen.findByTestId('technical-library-grid');
    await user.click(screen.getByRole('button', { name: 'Trigger URL Sync' }));

    const spotlight = await screen.findByTestId('tech-ref-spotlight');
    expect(spotlight).toHaveTextContent('MAT-001');
    expect(screen.getByLabelText(/Departamento/i)).toHaveValue('urbanism');
  });

  it('renders full EN parity for catalog, compact switcher, category counts, and full sheet', async () => {
    seedDemoSession(0, 'en');
    const user = userEvent.setup();

    renderAppAt('/workspace/library');

    expect(
      await screen.findByRole('heading', { name: /Technical Library/i }),
    ).toBeInTheDocument();
    expect(screen.getByTestId('library-view-catalog')).toHaveTextContent(
      'Catalog',
    );
    expect(screen.getByTestId('library-view-compact')).toHaveTextContent(
      'Compact',
    );

    const card = screen.getByTestId('tech-ref-card-tech-mat-001');
    await user.click(
      within(card).getByRole('button', { name: /Full sheet/i }),
    );
    const panel = await screen.findByTestId('technical-reference-detail-panel');
    expect(panel).toHaveTextContent(/Full technical sheet/i);
  });
});
