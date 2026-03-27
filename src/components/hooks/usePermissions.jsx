import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/lib/AuthContext';
import { UserProfileApi } from '@/api/supabaseApi';

export function usePermissions() {
  const { user, isAuthenticated } = useAuth();

  const { data: profiles = [], isLoading: isLoadingProfile } = useQuery({
    queryKey: ['user-profile-permissions', user?.email],
    queryFn: () => UserProfileApi.filter({ user_email: user.email }),
    enabled: isAuthenticated && !!user?.email,
    staleTime: 5 * 60 * 1000, // 5 min
  });

  const profileType = profiles[0]?.profile_type ?? null;

  return {
    profileType,
    isLoadingProfile,
    isAdmin:      profileType === 'administrador',
    isCoordinator: profileType === 'coordenador',
    isTeacher:    profileType === 'professor',
    isStudent:    profileType === 'aluno',
    isSecretary:  profileType === 'secretario',
    canDeleteTeacher:   ['coordenador', 'administrador'].includes(profileType),
    canViewTeacherPortal: ['professor', 'coordenador', 'administrador'].includes(profileType),
    canManageUsers:     ['coordenador', 'administrador'].includes(profileType),
    canViewReports:     ['coordenador', 'secretario', 'administrador'].includes(profileType),
    canViewFinancial:   ['secretario', 'administrador'].includes(profileType),
  };
}
