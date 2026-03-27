import { Toaster } from '@/components/ui/toaster';
import { Toaster as SonnerToaster } from '@/components/ui/sonner';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClientInstance } from '@/lib/query-client';
import { pagesConfig } from './pages.config';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import Login from '@/pages/Login';
import ChangePasswordModal from '@/components/common/ChangePasswordModal';
import ErrorBoundary from '@/components/common/ErrorBoundary';
import { Loader2 } from 'lucide-react';
import { useState, useEffect } from 'react';
import { UserProfileApi } from '@/api/supabaseApi';

const { Pages, Layout, mainPage } = pagesConfig;
const mainPageKey = mainPage ?? Object.keys(Pages)[0];
const MainPage = mainPageKey ? Pages[mainPageKey] : <></>;

const LayoutWrapper = ({ children, currentPageName }) =>
  Layout ? <Layout currentPageName={currentPageName}>{children}</Layout> : <>{children}</>;

const AppShell = () => {
  const { isAuthenticated, isLoadingAuth, userEmail } = useAuth();
  const [firstAccess, setFirstAccess] = useState(false);
  const [profileId, setProfileId]     = useState(null);
  const [checkedFirst, setCheckedFirst] = useState(false);

  // Check first access flag after login
  useEffect(() => {
    if (!isAuthenticated || !userEmail || checkedFirst) return;

    const checkFirstAccess = async () => {
      try {
        const justLoggedIn = sessionStorage.getItem('just_logged_in') === 'true';
        // Remove a flag IMEDIATAMENTE após ler, para que um "F5" ou abrir nova aba
        // (que copia a sessão) não exiba a tela novamente. O modal só aparecerá
        // literalmente 1 vez após o clique no botão de entrar.
        sessionStorage.removeItem('just_logged_in');
        
        if (!justLoggedIn) return; // Só mostra logo após o login
        
        const profiles = await UserProfileApi.filter({ user_email: userEmail });
        const profile = profiles[0];
        if (profile?.is_first_login) {
          setProfileId(profile.id);
          setFirstAccess(true);
        }
      } catch {
        // silently ignore
      } finally {
        setCheckedFirst(true);
      }
    };

    checkFirstAccess();
  }, [isAuthenticated, userEmail, checkedFirst]);

  // Reset on logout
  useEffect(() => {
    if (!isAuthenticated) {
      setFirstAccess(false);
      setCheckedFirst(false);
      setProfileId(null);
    }
  }, [isAuthenticated]);

  const handleCloseFirstAccess = async () => {
    setFirstAccess(false);
    sessionStorage.removeItem('just_logged_in');
    if (!profileId) return;
    try {
      const profiles = await UserProfileApi.filter({ id: profileId });
      const profile = profiles[0];
      if (profile) {
        await UserProfileApi.update(profileId, { is_first_login: false });
      }
    } catch (err) {
      console.error('Failed to update first access flag', err);
    }
  };

  if (isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-slate-900">
        <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <>
        <Login />
        <Toaster />
      </>
    );
  }

  return (
    <>
      {/* First access modal */}
      <ChangePasswordModal
        open={firstAccess}
        onClose={handleCloseFirstAccess}
        userEmail={userEmail}
        profileId={profileId}
      />

      <Router>
        <Routes>
          <Route
            path="/"
            element={
              <LayoutWrapper currentPageName={mainPageKey}>
                <MainPage />
              </LayoutWrapper>
            }
          />
          {Object.entries(Pages).map(([path, Page]) => (
            <Route
              key={path}
              path={`/${path}`}
              element={
                <LayoutWrapper currentPageName={path}>
                  <Page />
                </LayoutWrapper>
              }
            />
          ))}
          <Route path="*" element={<PageNotFound />} />
        </Routes>
        <Toaster />
        <SonnerToaster position="top-right" richColors />
      </Router>
    </>
  );
};

function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <QueryClientProvider client={queryClientInstance}>
          <AppShell />
        </QueryClientProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}

export default App;
