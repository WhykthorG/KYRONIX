import { canAccessPage } from '@/lib/contracts/access';

export const GLOBAL_SEARCH_MIN_QUERY_LENGTH = 2;

const removeDiacritics = (value) => (
  String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
);

export const normalizeSearchText = (value) => (
  removeDiacritics(value)
    .toLowerCase()
    .trim()
);

export const buildSearchText = (parts) => normalizeSearchText(parts.filter(Boolean).join(' '));

/**
 * Metadados das entidades indexadas pela RPC search_workspace (ordem de exibição).
 * Permissões efetivas: canAccessPage + RLS no banco.
 */
export const GLOBAL_SEARCH_ENTITY_META = [
  { key: 'students', label: 'Alunos', appId: 'students', page: 'Students' },
  { key: 'teachers', label: 'Professores', appId: 'teachers', page: 'Teachers' },
  { key: 'classes', label: 'Turmas', appId: 'classes', page: 'Classes' },
  { key: 'subjects', label: 'Disciplinas', appId: 'subjects', page: 'Subjects' },
  { key: 'assignments', label: 'Atividades', appId: 'assignments', page: 'Assignments' },
  { key: 'messages', label: 'Comunicados', appId: 'messages', page: 'Messages' },
  { key: 'occurrences', label: 'Ocorrências', appId: 'occurrences', page: 'Occurrences' },
  { key: 'library', label: 'Biblioteca', appId: 'library', page: 'LibraryPage' },
  { key: 'events', label: 'Calendário', appId: 'schoolcalendar', page: 'SchoolCalendar' },
  { key: 'users', label: 'Usuários', appId: 'users', page: 'UserManagement' },
];

export const getSearchableEntitiesForRole = (profileType) => (
  GLOBAL_SEARCH_ENTITY_META.filter((entity) => canAccessPage(profileType, entity.page))
);

export const rankSearchResult = (item, normalizedQuery) => {
  const title = normalizeSearchText(item.title);
  const subtitle = normalizeSearchText(item.subtitle);

  if (title === normalizedQuery) return 0;
  if (title.startsWith(normalizedQuery)) return 1;
  if (title.includes(normalizedQuery)) return 2;
  if (subtitle.startsWith(normalizedQuery)) return 3;
  if (subtitle.includes(normalizedQuery)) return 4;
  return 5;
};
