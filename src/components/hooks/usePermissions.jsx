import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/lib/AuthContext';
import { UserProfileApi } from '@/api/supabaseApi';
import {
  canCreateSystemUsers,
  canManageUsers,
  canUseDirectChat,
  canViewReports,
  canViewTeacherPortal,
  hasPermission as checkPermission,
  PERMISSIONS,
} from '@/lib/contracts/access';

export function usePermissions() {
  const { user, isAuthenticated } = useAuth();

  const {
    data: profiles = [],
    isLoading: isLoadingProfile,
    isSuccess,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ['user-profile-permissions', user?.email],
    queryFn: () => UserProfileApi.filter({ user_email: user.email }),
    enabled: isAuthenticated && !!user?.email,
    staleTime: 5 * 60 * 1000, // 5 min
  });

  const profileType = profiles[0]?.profile_type ?? null;

  return {
    profileType,
    isLoadingProfile,
    hasResolvedProfile: isSuccess,
    isProfileLookupError: isError,
    profileLookupError: error,
    hasProfile: profiles.length > 0,
    refetchProfile: refetch,
    isAdmin:      profileType === 'administrador',
    isCoordinator: profileType === 'coordenador',
    isTeacher:    profileType === 'professor',
    isStudent:    profileType === 'aluno',
    isGuardian:   profileType === 'responsavel',
    isSecretary:  profileType === 'secretario',
    hasPermission: (permission) => checkPermission(profileType, permission),
    canDeleteTeacher: checkPermission(profileType, PERMISSIONS.TEACHERS_WRITE),
    canViewTeacherPortal: canViewTeacherPortal(profileType),
    canManageUsers: canManageUsers(profileType),
    canCreateSystemUsers: canCreateSystemUsers(profileType),
    canViewReports: canViewReports(profileType),
    canUseDirectChat: canUseDirectChat(profileType),
    canViewFinancial: checkPermission(profileType, PERMISSIONS.REPORTS_VIEW),
  };
}
