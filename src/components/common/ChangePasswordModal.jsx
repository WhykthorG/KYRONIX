import React, { useState } from 'react';
import { supabase } from '@/lib/supabase';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from '@/components/ui/dialog';
import { PasswordInput } from '@/components/common/ValidatedInput';
import { validatePassword } from '@/lib/validators';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { KeyRound, Eye, EyeOff, CheckCircle } from 'lucide-react';

/**
 * Shown automatically on first login.
 * Uses localStorage to track first-access state (avoids RLS permission issues).
 *
 * Usage:
 *   const isFirst = isFirstAccess(userEmail);
 *   markAccessDone(userEmail);
 */
export function isFirstAccess(email) {
  if (!email) return false;
  try {
    const done = JSON.parse(localStorage.getItem('project_wg_first_access_done') || '[]');
    return !done.includes(email);
  } catch { return false; }
}

export function markAccessDone(email) {
  if (!email) return;
  try {
    const done = JSON.parse(localStorage.getItem('project_wg_first_access_done') || '[]');
    if (!done.includes(email)) {
      done.push(email);
      localStorage.setItem('project_wg_first_access_done', JSON.stringify(done));
    }
  } catch {}
}

export default function ChangePasswordModal({ open, onClose, userEmail }) {
  const [step, setStep]               = useState('prompt');
  const [newPassword, setNewPassword] = useState('');
  const [confirm, setConfirm]         = useState('');
  const [showPwd, setShowPwd]         = useState(false);
  const [loading, setLoading]         = useState(false);
  const [error, setError]             = useState('');

  const handleSkip = () => {
    markAccessDone(userEmail);
    onClose();
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setError('');

    const { valid: pwValid, errors: pwErrors } = validatePassword(newPassword);
    if (!pwValid) {
      setError(pwErrors[0] || 'Senha não atende aos requisitos mínimos.');
      return;
    }
    if (newPassword !== confirm) {
      setError('As senhas não coincidem.');
      return;
    }

    setLoading(true);
    try {
      const { error: authErr } = await supabase.auth.updateUser({ password: newPassword });
      if (authErr) throw authErr;
      markAccessDone(userEmail);
      setStep('done');
    } catch (err) {
      setError(err.message ?? 'Erro ao trocar a senha.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => { if (!v && step === 'done') onClose(); }}
    >
      <DialogContent
        className="max-w-md"
        onInteractOutside={(e) => e.preventDefault()}
        onEscapeKeyDown={(e) => { if (step !== 'done') e.preventDefault(); }}
      >
        <DialogDescription className="sr-only">
          Primeiro acesso — configuração de senha
        </DialogDescription>

        {step === 'prompt' && (
          <>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <KeyRound className="w-5 h-5 text-indigo-600" />
                Bem-vindo ao Project WG!
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <p className="text-sm text-slate-600">
                Este é seu primeiro acesso. Deseja criar uma senha personalizada agora?
              </p>
              <p className="text-xs text-slate-400">
                Você pode pular e continuar com a senha atual. Recomendamos criar uma senha própria para maior segurança.
              </p>
            </div>
            <div className="flex gap-3 justify-end">
              <Button variant="outline" onClick={handleSkip}>
                Usar senha atual
              </Button>
              <Button className="bg-indigo-600 hover:bg-indigo-700" onClick={() => setStep('form')}>
                Criar nova senha
              </Button>
            </div>
          </>
        )}

        {step === 'form' && (
          <>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <KeyRound className="w-5 h-5 text-indigo-600" />
                Criar nova senha
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleChangePassword} className="space-y-4 py-2">
              <PasswordInput
                label="Nova senha"
                required
                value={newPassword}
                onChange={setNewPassword}
                showStrength={true}
              />
              <PasswordInput
                label="Confirmar senha"
                required
                confirm={true}
                confirmValue={newPassword}
                value={confirm}
                onChange={setConfirm}
                showStrength={false}
              />
              {error && <p className="text-sm text-red-500">{error}</p>}
              <div className="flex gap-3 justify-end pt-2">
                <Button type="button" variant="outline" onClick={() => setStep('prompt')}>
                  Voltar
                </Button>
                <Button type="submit" className="bg-indigo-600 hover:bg-indigo-700" disabled={loading}>
                  {loading ? 'Salvando...' : 'Salvar senha'}
                </Button>
              </div>
            </form>
          </>
        )}

        {step === 'done' && (
          <>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-emerald-500" />
                Senha atualizada!
              </DialogTitle>
            </DialogHeader>
            <p className="text-sm text-slate-600 py-2">
              Sua nova senha foi salva. Bem-vindo ao Project WG!
            </p>
            <div className="flex justify-end">
              <Button className="bg-indigo-600 hover:bg-indigo-700" onClick={onClose}>
                Entrar no sistema
              </Button>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
