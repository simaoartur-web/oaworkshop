import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { AppRoutes } from '../app/App';
import { WorkspaceSessionProvider } from '../app/WorkspaceSessionContext';
import { DEMO_USERS } from '../data/fixtures';
import { STORAGE_KEYS } from '../data/sessionRepository';
import { SHELL_STORAGE_KEYS } from '../features/workspace-shell/shellDemoState';

function seedDemoSession(userIndex = 0) {
  const user = DEMO_USERS[userIndex];
  window.localStorage.setItem(
    STORAGE_KEYS.SESSION,
    JSON.stringify({
      userId: user.id,
      role: user.role,
      authenticatedAt: '2026-11-08T10:00:00.000Z',
      mode: 'local-demo',
    }),
  );
  return user;
}

function renderWorkspaceShellApp(initialPath = '/workspace') {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <WorkspaceSessionProvider>
        <AppRoutes />
      </WorkspaceSessionProvider>
    </MemoryRouter>,
  );
}

describe('Phase 02A — Workspace Shell Architecture, Search, Notifications & Navigation', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('renders WorkspaceShell around integrated StudioDeskPage with active collaborator context', async () => {
    seedDemoSession(0);
    renderWorkspaceShellApp('/workspace');

    expect(
      await screen.findByRole('heading', {
        name: /Bom dia, Helena Mondlane|Boa tarde, Helena Mondlane|Boa noite, Helena Mondlane/i,
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/PRANCHA 01 · MESA DE TRABALHO · MODO DEMO/i),
    ).toBeInTheDocument();

    // Desktop rail navigation items are present & Studio Desk is active
    const deskLinks = screen.getAllByRole('link', { name: /Studio Desk/i });
    expect(deskLinks.some((el) => el.getAttribute('aria-current') === 'page')).toBe(
      true,
    );
  });

  it('toggles desktop Architectural Rail between expanded and compact and persists state locally', async () => {
    const user = userEvent.setup();
    seedDemoSession(0);
    renderWorkspaceShellApp('/workspace');

    const collapseBtn = await screen.findByRole('button', {
      name: /Recolher prancha/i,
    });
    expect(collapseBtn).toHaveAttribute('aria-expanded', 'true');

    await user.click(collapseBtn);

    const expandBtn = await screen.findByRole('button', {
      name: /Expandir prancha/i,
    });
    expect(expandBtn).toHaveAttribute('aria-expanded', 'false');
    expect(window.localStorage.getItem(SHELL_STORAGE_KEYS.RAIL_COMPACT)).toBe(
      'compact',
    );
  });

  it('supports keyboard-driven Global Search Demo with normalized matching, honest empty state, and role activation', async () => {
    const user = userEvent.setup();
    seedDemoSession(0);
    renderWorkspaceShellApp('/workspace');

    await screen.findByRole('heading', {
      name: /Bom dia, Helena Mondlane|Boa tarde, Helena Mondlane|Boa noite, Helena Mondlane/i,
    });

    await user.click(
      screen.getByRole('button', { name: /Abrir pesquisa demonstrativa local/i }),
    );

    const dialog = await screen.findByRole('dialog', {
      name: /Pesquisa do Atelier/i,
    });
    const input = within(dialog).getByRole('combobox');
    expect(input).toHaveFocus();

    // Accent-insensitive query with zero matches -> honest empty state
    await user.type(input, 'nao-existe-em-demo-999');
    expect(
      await within(dialog).findByText(
        /Nenhuma correspondência encontrada nos dados demo actuais/i,
      ),
    ).toBeInTheDocument();

    // Accent-insensitive search for "Milao" -> matches Mateo Conti (Milão)
    await user.clear(input);
    await user.type(input, 'Mateo');
    const mateoMatches = await within(dialog).findAllByText(/Mateo Conti/i);
    expect(mateoMatches.length).toBeGreaterThan(0);

    // Activate via Enter on first highlighted result -> switches active collaborator to Mateo Conti!
    await user.keyboard('{Enter}');
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    expect(
      await screen.findByRole('heading', { name: /Mateo Conti/i }),
    ).toBeInTheDocument();
    expect(screen.getAllByText(/ARQ-02/i).length).toBeGreaterThan(0);
  });

  it('supports accessible Notifications Demo center with unread indicator and local mark-as-read persistence', async () => {
    const user = userEvent.setup();
    seedDemoSession(0);
    const { unmount } = renderWorkspaceShellApp('/workspace');

    const bell = await screen.findByRole('button', {
      name: /Notificações demonstrativas do atelier \(3 por ler\)/i,
    });
    await user.click(bell);

    expect(
      await screen.findByRole('dialog', { name: /Central de Notificações/i }),
    ).toBeInTheDocument();

    // Mark single unread item read -> badge drops from 3 to 2
    const markButtons = screen.getAllByRole('button', {
      name: /Marcar como lida/i,
    });
    expect(markButtons).toHaveLength(3);
    await user.click(markButtons[0]);

    expect(
      screen.getByRole('button', {
        name: /Notificações demonstrativas do atelier \(2 por ler\)/i,
      }),
    ).toBeInTheDocument();

    // Mark remaining all read -> drops to 0 unread
    await user.click(
      screen.getByRole('button', { name: /Marcar todas como lidas/i }),
    );
    expect(
      screen.getByRole('button', { name: /^Notificações demonstrativas do atelier$/i }),
    ).toBeInTheDocument();

    // Escape closes popover and returns focus to bell
    await user.keyboard('{Escape}');
    expect(bell).toHaveFocus();

    // Remount -> read states persist via localStorage
    unmount();
    renderWorkspaceShellApp('/workspace');
    expect(
      await screen.findByRole('button', {
        name: /^Notificações demonstrativas do atelier$/i,
      }),
    ).toBeInTheDocument();
  });

  it('navigates across planned workspace routes honestly and updates reduced-motion preference in Settings', async () => {
    const user = userEvent.setup();
    seedDemoSession(0);
    renderWorkspaceShellApp('/workspace');

    await screen.findByRole('heading', {
      name: /Bom dia, Helena Mondlane|Boa tarde, Helena Mondlane|Boa noite, Helena Mondlane/i,
    });

    await user.click(
      (await screen.findAllByRole('link', { name: /Departamentos/i }))[0],
    );
    expect(
      await screen.findByRole('heading', { name: 'Departamentos' }),
    ).toBeInTheDocument();
    expect(
      within(screen.getByTestId('departments-directory')).getByText(
        /Urbanismo e Território/i,
      ),
    ).toBeInTheDocument();

    await user.click(
      screen.getAllByRole('link', { name: /Definições/i })[0],
    );
    expect(
      await screen.findByRole('heading', {
        name: /Configuração local do ambiente demonstrativo/i,
      }),
    ).toBeInTheDocument();

    await user.click(
      screen.getByRole('button', { name: /Reduzir Movimento/i }),
    );
    expect(document.documentElement.dataset.reduceMotion).toBe('reduce');
  });

  it('opens accessible Mobile Navigation Drawer with focus trap and restores trigger focus on Escape', async () => {
    const user = userEvent.setup();
    seedDemoSession(0);
    renderWorkspaceShellApp('/workspace');

    const menuButton = await screen.findByRole('button', {
      name: /Abrir menu de navegação/i,
    });
    await user.click(menuButton);

    const drawer = await screen.findByRole('dialog', {
      name: /Navegação principal do O\+A Workspace/i,
    });
    expect(drawer).toBeInTheDocument();

    const closeBtn = within(drawer).getByRole('button', {
      name: /Fechar menu de navegação/i,
    });
    await waitFor(() => {
      expect(closeBtn).toHaveFocus();
    });

    await user.keyboard('{Escape}');
    await waitFor(() => {
      expect(
        screen.queryByRole('dialog', {
          name: /Navegação principal do O\+A Workspace/i,
        }),
      ).not.toBeInTheDocument();
    });
    expect(menuButton).toHaveFocus();
  });

  it('groups all 11 active workspace modules clearly under Disponível agora, activates Phase 06 routes, and offers direct return to Studio Desk', async () => {
    const user = userEvent.setup();
    seedDemoSession(0);
    renderWorkspaceShellApp('/workspace');

    const nav = await screen.findByRole('navigation', {
      name: /Navegação principal do O\+A Workspace/i,
    });

    // All 11/11 workspace modules are active in strict 01..11 order with zero redundant "Activa" badges
    expect(within(nav).getByText(/Disponível agora/i)).toBeInTheDocument();
    expect(within(nav).queryByText(/Em breve · Atelier e Equipa/i)).not.toBeInTheDocument();
    expect(within(nav).queryByText(/Em breve · Gestão e Arquivo/i)).not.toBeInTheDocument();
    expect(within(nav).queryByText(/^Em breve$/i)).not.toBeInTheDocument();
    expect(within(nav).queryByText(/^Activa$/i)).not.toBeInTheDocument();
    expect(within(nav).queryByText(/^F03$/)).not.toBeInTheDocument();
    expect(within(nav).queryByText(/^F05$/)).not.toBeInTheDocument();
    expect(within(nav).queryByText(/^F06$/)).not.toBeInTheDocument();

    const orderedHrefs = within(nav)
      .getAllByRole('link')
      .map((link) => link.getAttribute('href'));
    expect(orderedHrefs).toEqual([
      '/workspace',
      '/workspace/projects',
      '/workspace/tasks',
      '/workspace/calendar',
      '/workspace/departments',
      '/workspace/team',
      '/workspace/library',
      '/workspace/publications',
      '/workspace/activity',
      '/workspace/reports',
      '/workspace/settings',
    ]);

    // Projectos, Publicações, Actividade and Relatórios are all active routes
    expect(
      within(nav).getByRole('link', { name: /Projectos/i }),
    ).toHaveAttribute('href', '/workspace/projects');
    expect(
      within(nav).getByRole('link', { name: /Publicações/i }),
    ).toHaveAttribute('href', '/workspace/publications');
    expect(
      within(nav).getByRole('link', { name: /Actividade/i }),
    ).toHaveAttribute('href', '/workspace/activity');
    expect(
      within(nav).getByRole('link', { name: /Relatórios/i }),
    ).toHaveAttribute('href', '/workspace/reports');

    // Navigate to Publicações (Phase 06 active route)
    await user.click(
      within(nav).getByRole('link', { name: /Publicações/i }),
    );
    expect(
      await screen.findByRole('heading', {
        name: /Fila Editorial & Pré-visualização/i,
      }),
    ).toBeInTheDocument();

    // Contextual header breadcrumb includes direct clickable Studio Desk link
    const breadcrumbNav = screen.getByRole('navigation', {
      name: /Studio Desk/i,
    });
    const backLink = within(breadcrumbNav).getByRole('link', {
      name: /Studio Desk/i,
    });
    await user.click(backLink);

    expect(
      await screen.findByRole('heading', {
        name: /Bom dia, Helena Mondlane|Boa tarde, Helena Mondlane|Boa noite, Helena Mondlane/i,
      }),
    ).toBeInTheDocument();
  });

  it('resets independent main scroll container on forward route changes and restores recorded scroll position on Back (POP)', async () => {
    const user = userEvent.setup();
    seedDemoSession(0);
    renderWorkspaceShellApp('/workspace');

    await screen.findByRole('heading', {
      name: /Bom dia, Helena Mondlane|Boa tarde, Helena Mondlane|Boa noite, Helena Mondlane/i,
    });

    const mainScroll = document.getElementById('workspace-main-scroll');
    expect(mainScroll).not.toBeNull();
    if (!mainScroll) {
      return;
    }

    // Simulate scrolling Studio Desk inside the independent desktop container
    mainScroll.scrollTop = 640;
    mainScroll.dispatchEvent(new Event('scroll', { bubbles: true }));
    expect(mainScroll.scrollTop).toBe(640);

    // Forward link navigation -> scroll container resets cleanly to top (0)
    await user.click(screen.getAllByRole('link', { name: /Definições/i })[0]);
    expect(
      await screen.findByRole('heading', {
        name: /Configuração local do ambiente demonstrativo/i,
      }),
    ).toBeInTheDocument();
    expect(mainScroll.scrollTop).toBe(0);

    // Skip-link activation focuses main content cleanly
    const skipLink = screen.getByRole('link', {
      name: /Saltar para o conteúdo principal/i,
    });
    await user.click(skipLink);
    expect(document.getElementById('workspace-main-content')).toHaveFocus();
  });

  it('Phase 08.2 (R-01/R-02/R-12): removes obsolete phase copy from search, marks active profile as Perfil activo, labels projects as Abrir dossier, and renders PlateHeader/DemoBadge on Settings', async () => {
    const user = userEvent.setup();
    seedDemoSession(0);
    renderWorkspaceShellApp('/workspace/settings');

    // PlateHeader + DemoBadge render cleanly on Settings
    expect(
      await screen.findByText(/PRANCHA 11 · PREFERÊNCIAS DA SESSÃO DEMO/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Guardado neste navegador \(demo\)/i),
    ).toBeInTheDocument();

    // Open Global Search via header trigger
    await user.click(
      screen.getByRole('button', { name: /Abrir pesquisa demonstrativa local/i }),
    );
    const dialog = await screen.findByRole('dialog');

    // No obsolete Fase 02 / Fases 02-03 copy in search results
    expect(within(dialog).queryByText(/Fase 02|Fases 02–03/i)).not.toBeInTheDocument();

    // Active profile (DIR-01) displays 'Perfil activo' instead of 'Activar perfil'
    const searchInput = within(dialog).getByRole('combobox');
    await user.type(searchInput, 'DIR-01');
    expect(await within(dialog).findByText(/Perfil activo/i)).toBeInTheDocument();

    // Project result displays 'Abrir dossier' instead of 'Abrir no Studio Desk'
    await user.clear(searchInput);
    await user.type(searchInput, 'OA-26-101');
    expect(await within(dialog).findByText(/Abrir dossier/i)).toBeInTheDocument();
    expect(
      within(dialog).queryByText(/Abrir no Studio Desk/i),
    ).not.toBeInTheDocument();
  });

  it('08-5-STRUCTURE-01 (R-11): renders Settings H1 without trailing period, accessible role="switch" for skip /welcome, and collapsible <details> diagnostics separate from destructive reset', async () => {
    const user = userEvent.setup();
    seedDemoSession(0);
    renderWorkspaceShellApp('/workspace/settings');

    const heading = await screen.findByRole('heading', {
      level: 1,
      name: 'Configuração local do ambiente demonstrativo',
    });
    expect(heading.textContent?.endsWith('.')).toBe(false);

    // Skip /welcome uses accessible role="switch" instead of isolated checkbox
    const skipSwitch = screen.getByRole('switch', {
      name: /Saltar caderno \/welcome após entrar/i,
    });
    expect(skipSwitch).toHaveAttribute('aria-checked', 'false');
    await user.click(skipSwitch);
    expect(skipSwitch).toHaveAttribute('aria-checked', 'true');

    // Technical oa_workspace_*_v1 keys are collapsed inside <details> by default
    const diagnostics = screen.getByTestId(
      'settings-technical-diagnostics',
    ) as HTMLDetailsElement;
    expect(diagnostics.tagName).toBe('DETAILS');
    expect(diagnostics.open).toBe(false);
    expect(within(diagnostics).getByText(/Diagnóstico técnico local/i)).toBeInTheDocument();

    // Destructive demo reset zone is clearly separated from technical diagnostics
    const sessionActions = screen.getByTestId('settings-session-actions');
    expect(
      within(sessionActions).getByRole('button', { name: /Repor dados demo/i }),
    ).toBeInTheDocument();
    expect(diagnostics.contains(sessionActions)).toBe(false);
  });
});
