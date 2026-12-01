import type { AppLanguage, Role } from '../../data/types';

export interface OnboardingStepCopy {
  stepCode: string;
  title: string;
  summary: string;
  highlights: readonly string[];
}

export interface OnboardingDictionary {
  banner: {
    eyebrow: string;
    message: string;
    startCta: string;
    dismissCta: string;
    regionAria: string;
  };
  dialog: {
    eyebrow: string;
    closeAria: string;
    stepOfLabel: (current: number, total: number) => string;
    roleContextLabel: string;
    roleTips: Record<Role, string>;
    previousBtn: string;
    nextBtn: string;
    finishBtn: string;
    dismissBtn: string;
    steps: readonly [
      OnboardingStepCopy,
      OnboardingStepCopy,
      OnboardingStepCopy,
      OnboardingStepCopy,
    ];
  };
  announcements: {
    completed: string;
    dismissed: string;
    restarted: string;
  };
}

export const ONBOARDING_COPY: Record<AppLanguage, OnboardingDictionary> = {
  pt: {
    banner: {
      eyebrow: 'GUIA DO ATELIER · 4 PASSOS',
      message:
        'Primeira visita? Explore em 1 minuto as 11 pranchas, pesquisa rápida e fluxos locais do O+A Workspace.',
      startCta: 'Iniciar guia (4 passos)',
      dismissCta: 'Ignorar',
      regionAria: 'Guia introdutório opcional do O+A Workspace',
    },
    dialog: {
      eyebrow: 'ORIENTAÇÃO EDITORIAL · O+A WORKSPACE (DEMO)',
      closeAria: 'Fechar guia introdutório',
      stepOfLabel: (current, total) => `Passo ${current} de ${total}`,
      roleContextLabel: 'Foco do perfil activo',
      roleTips: {
        director:
          'Como Direcção, pode acompanhar o portefólio Maputo–Milão no Studio Desk, aprovar a fila editorial em Publicações e consultar sínteses em Relatórios.',
        project_manager:
          'Como Gestão de Projectos, utilize Tarefas, Calendário e Departamentos para equilibrar marcos e dependências entre frentes.',
        architect:
          'Como Arquitectura, navegue entre o Studio Desk, Dossiers de Projecto, Visualizador 3D (.glb/.gltf) e a Biblioteca Técnica.',
        department_lead:
          'Como Coordenação de Departamento, acompanhe equipas, dossiers activos e referências técnicas a partir de Departamentos e Equipa.',
        communications:
          'Como Comunicação, reveja propostas editoriais em Publicações (sempre privadas por omissão) e acompanhe o registo em Actividade.',
        staff:
          'Como Colaboração / Investigação, consulte a Biblioteca Técnica, as suas tarefas atribuídas e o calendário operacional do atelier.',
      },
      previousBtn: 'Anterior',
      nextBtn: 'Seguinte',
      finishBtn: 'Concluir',
      dismissBtn: 'Ignorar',
      steps: [
        {
          stepCode: '01 / 04',
          title: 'Organização das 11 Pranchas do Atelier',
          summary:
            'A barra lateral esquerda reúne todas as áreas operacionais numeradas de 01 a 11, mantendo o cabeçalho contextual e os relógios Maputo / Milão sempre visíveis.',
          highlights: [
            '01–04 Operação diária: Studio Desk, Projectos, Tarefas e Calendário.',
            '05–07 Estrutura técnica: Departamentos (9 frentes), Equipa (6 perfis demo) e Biblioteca Técnica.',
            '08–11 Controlo e preferências: Publicações, Actividade, Relatórios e Definições.',
          ],
        },
        {
          stepCode: '02 / 04',
          title: 'Pesquisa Global (Ctrl+K / ⌘K) e Atalhos',
          summary:
            'Aceda instantaneamente a qualquer secção, dossier de projecto, colaborador, departamento ou ficha técnica sem sair do teclado.',
          highlights: [
            'Prima Ctrl+K (Windows/Linux) ou ⌘K (macOS) em qualquer prancha para abrir a Pesquisa Global.',
            'Navegue resultados com as setas ↑ / ↓, confirme com Enter e feche qualquer modal com Escape.',
            'Alterne idioma PT / EN no cabeçalho ou ajuste movimento reduzido e prancha compacta em Definições.',
          ],
        },
        {
          stepCode: '03 / 04',
          title: 'Fluxos Operacionais: Desk, Projectos/3D e Tarefas',
          summary:
            'As alterações locais sincronizam automaticamente neste navegador entre a Mesa de Trabalho, a Biblioteca de Projectos, o Visualizador 3D e as Tarefas.',
          highlights: [
            'Studio Desk (01) destaca prioridades e projectos activos sincronizados com Projectos (02).',
            'Cada dossier inclui 6 secções e acesso ao Visualizador 3D WebGL para estudos .glb/.gltf locais.',
            'Tarefas (03) alterna entre Lista e Quadro Kanban e alimenta directamente o Calendário (04).',
          ],
        },
        {
          stepCode: '04 / 04',
          title: 'Biblioteca Técnica, Publicações, Actividade e Relatórios',
          summary:
            'Todos os dados são demonstrativos e guardados apenas no seu navegador — sem servidor nem alterações ao website público oa-workshop.com.',
          highlights: [
            'Biblioteca Técnica (07) organiza fichas de materiais, sistemas construtivos e estudos (apenas metadados).',
            'Publicações (08) mantém todos os projectos privados por omissão, com pré-visualização editorial segura.',
            'Actividade (09) e Relatórios (10) consolidam indicadores derivados com exportação JSON local e impressão.',
          ],
        },
      ],
    },
    announcements: {
      completed: 'Guia introdutório concluído.',
      dismissed: 'Guia introdutório ignorado.',
      restarted: 'Guia introdutório reativado.',
    },
  },
  en: {
    banner: {
      eyebrow: 'STUDIO GUIDE · 4 STEPS',
      message:
        'First visit? Explore the 11 studio plates, quick search, and local workflows of O+A Workspace in 1 minute.',
      startCta: 'Start guide (4 steps)',
      dismissCta: 'Dismiss',
      regionAria: 'Optional O+A Workspace orientation guide',
    },
    dialog: {
      eyebrow: 'EDITORIAL ORIENTATION · O+A WORKSPACE (DEMO)',
      closeAria: 'Close orientation guide',
      stepOfLabel: (current, total) => `Step ${current} of ${total}`,
      roleContextLabel: 'Active profile lens',
      roleTips: {
        director:
          'As Direction, monitor the Maputo–Milan portfolio on Studio Desk, review the editorial queue in Publications, and inspect summaries in Reports.',
        project_manager:
          'As Project Management, use Tasks, Calendar, and Departments to balance milestones and cross-discipline dependencies.',
        architect:
          'As Architecture, move seamlessly between Studio Desk, Project Dossiers, the 3D Viewer (.glb/.gltf), and the Technical Library.',
        department_lead:
          'As Department Lead, track teams, active dossiers, and technical references across Departments and Team.',
        communications:
          'As Communications, review editorial proposals in Publications (always private by default) and monitor the unified Activity feed.',
        staff:
          'As Staff / Research, consult the Technical Library, your assigned tasks, and the studio operational calendar.',
      },
      previousBtn: 'Previous',
      nextBtn: 'Next',
      finishBtn: 'Finish',
      dismissBtn: 'Dismiss',
      steps: [
        {
          stepCode: '01 / 04',
          title: 'How the 11 Studio Plates Are Organized',
          summary:
            'The left architectural rail groups every operational module numbered 01 through 11, keeping the contextual header and Maputo / Milan clocks always visible.',
          highlights: [
            '01–04 Daily operations: Studio Desk, Projects, Tasks, and Calendar.',
            '05–07 Studio structure: Departments (9 disciplines), Team (6 demo profiles), and Technical Library.',
            '08–11 Control & preferences: Publications, Activity, Reports, and Settings.',
          ],
        },
        {
          stepCode: '02 / 04',
          title: 'Global Search (Ctrl+K / ⌘K) & Keyboard Shortcuts',
          summary:
            'Jump directly to any module, project dossier, collaborator, department, or technical reference without leaving the keyboard.',
          highlights: [
            'Press Ctrl+K (Windows/Linux) or ⌘K (macOS) from any plate to open Global Search.',
            'Move through results with ↑ / ↓ arrows, confirm with Enter, and close any dialog with Escape.',
            'Switch PT / EN from the header or configure reduced motion and compact rail in Settings.',
          ],
        },
        {
          stepCode: '03 / 04',
          title: 'Core Operational Flows: Desk, Projects/3D & Tasks',
          summary:
            'Local updates synchronize live in this browser across Studio Desk, the Project Library, the 3D Viewer, and Tasks.',
          highlights: [
            'Studio Desk (01) surfaces active priorities and dossiers synced with Projects (02).',
            'Each dossier offers 6 structured sections plus a WebGL 3D Viewer for local .glb/.gltf studies.',
            'Tasks (03) switches between List and Kanban Board and feeds directly into Calendar (04).',
          ],
        },
        {
          stepCode: '04 / 04',
          title: 'Technical Library, Publications, Activity & Reports',
          summary:
            'All records are demonstrative and stored locally in this browser — zero remote servers and zero changes to the public website oa-workshop.com.',
          highlights: [
            'Technical Library (07) catalogs materials, constructive systems, and studies (metadata only).',
            'Publications (08) keeps every project private by default with safe editorial previewing.',
            'Activity (09) and Reports (10) consolidate derived metrics with local JSON export and print views.',
          ],
        },
      ],
    },
    announcements: {
      completed: 'Orientation guide completed.',
      dismissed: 'Orientation guide dismissed.',
      restarted: 'Orientation guide restarted.',
    },
  },
};
