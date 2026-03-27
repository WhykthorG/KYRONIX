import React from 'react';
import { Button } from "@/components/ui/button";
import { Plus, ArrowLeft } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { usePermissions } from '@/components/hooks/usePermissions';

export default function PageHeader({ 
  title, 
  subtitle, 
  action, 
  actionLabel = "Novo", 
  actionIcon: ActionIcon = Plus,
  // Back button props
  backTo,        // route string e.g. '/Dashboard' — uses navigate()
  backAction,    // function — called when back is clicked (for internal state reset)
  backLabel = "Voltar",
  children 
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const { profileType } = usePermissions();

  const canAccessDashboard = ['coordenador', 'secretario', 'administrador'].includes(profileType);
  const cameFromDashboard = Boolean(
    location.state?.fromDashboard || sessionStorage.getItem('route_previous') === '/Dashboard'
  );
  const canShowDashboardBack = backTo !== '/Dashboard' || (canAccessDashboard && cameFromDashboard);

  const handleBack = () => {
    if (backAction) {
      backAction();
    } else if (backTo) {
      navigate(backTo);
    } else {
      window.history.back();
    }
  };

  const showBack = !!(backTo || backAction) && canShowDashboardBack;

  return (
    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
      <div className="flex items-center gap-3">
        {showBack && (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleBack}
            className="text-slate-500 hover:text-slate-800 hover:bg-slate-100 -ml-2 gap-1.5"
          >
            <ArrowLeft className="w-4 h-4" />
            {backLabel}
          </Button>
        )}
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
          {subtitle && (
            <p className="text-slate-500 mt-1">{subtitle}</p>
          )}
        </div>
      </div>
      <div className="flex items-center gap-3">
        {children}
        {action && (
          <Button onClick={action} className="bg-indigo-600 hover:bg-indigo-700">
            <ActionIcon className="w-4 h-4 mr-2" />
            {actionLabel}
          </Button>
        )}
      </div>
    </div>
  );
}
