import React from 'react';
import { useAuth } from '@/lib/AuthContext';
import { Button } from '@/components/ui/button';
import { ShieldAlert } from 'lucide-react';

export default function UserNotRegisteredError() {
  const { logout } = useAuth();
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
      <div className="text-center max-w-md">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-red-100 mb-4">
          <ShieldAlert className="w-8 h-8 text-red-600" />
        </div>
        <h1 className="text-2xl font-bold text-slate-900 mb-2">Acesso não autorizado</h1>
        <p className="text-slate-500 mb-6">
          Seu e-mail ainda não possui um perfil de acesso cadastrado.
          Entre em contato com o administrador do sistema.
        </p>
        <Button variant="outline" onClick={() => logout()}>Sair</Button>
      </div>
    </div>
  );
}
