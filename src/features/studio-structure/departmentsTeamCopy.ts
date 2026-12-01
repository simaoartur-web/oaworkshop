import type { AppLanguage } from '../../data/types';

export interface DepartmentsTeamMicroCopy {
  departments: {
    quickSelectorLabel: string;
    quickJumpToDetail: string;
    openDepartmentTeam: string;
    zeroActivityStripLabel: string;
  };
  team: {
    activeSessionBadge: string;
    ledShort: string;
    contributedShort: string;
    openTasksShort: string;
    completedTasksShort: string;
  };
}

export const DEPARTMENTS_TEAM_COPY: Record<
  AppLanguage,
  DepartmentsTeamMicroCopy
> = {
  pt: {
    departments: {
      quickSelectorLabel: 'Seleccionar departamento',
      quickJumpToDetail: 'Ir para ficha',
      openDepartmentTeam: 'Equipa do departamento',
      zeroActivityStripLabel: 'Resumo de áreas sem registos activos',
    },
    team: {
      activeSessionBadge: 'Sessão activa',
      ledShort: 'Coordenação',
      contributedShort: 'Colaboração',
      openTasksShort: 'Tarefas abertas',
      completedTasksShort: 'Concluídas',
    },
  },
  en: {
    departments: {
      quickSelectorLabel: 'Select department',
      quickJumpToDetail: 'Jump to sheet',
      openDepartmentTeam: 'Department team',
      zeroActivityStripLabel: 'Areas with zero active records',
    },
    team: {
      activeSessionBadge: 'Active session',
      ledShort: 'Led',
      contributedShort: 'Contributed',
      openTasksShort: 'Open tasks',
      completedTasksShort: 'Completed',
    },
  },
};
