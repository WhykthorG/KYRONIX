import React, { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { UserProfileApi } from '@/api/supabaseApi';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { KeyRound, Eye, EyeOff, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';

/**
 * Shown automatically on first login when the user profile
 * has the [primeiro_acesso] flag in the notes field.
 *
 * Props:
 *   open       — boolean
 *   onClose    — () => void
 *   userEmail  — string
 *   profileId  — string (user_profiles.id)
 */
export default function ChangePasswordModal({ open, onClose, userEmail, profileId }) {
  const [step, setStep]           = useState('prompt'); // 'prompt' | 'form' | 'done'
  const [newPassword, setNewPassword] = useState('');
  const [confirm, setConfirm]     = useState('');
  const [showPwd, setShowPwd]     = useState(false);
  const [loading, setLoading]     = useState(false);
  const [error, setError]         = useState('');

  const handleSkip = async () => {
    // Remove the first_access flag without changing password
    if (profileId) {
      const profile = await UserProfileApi.get(profileId).catch(() => null);
      if (profile?.notes) {
        const cleaned = profile.notes.replace('[primeiro_acesso]', '').trim();
        await UserProfileApi.update(profileId, { notes: cleaned }).catch(() => {});
      }
    }
    onClose();
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setError('');

    if (newPassword.length < 6) {
      setError('A senha deve ter pelo menos 6 caracteres.');
      return;
    }
    if (newPassword !== confirm) {
      setError('As senhas não coincidem.');
      return;
    }

    setLoading(true);
    try {
      // Update password via Supabase Auth
      const { error: authErr } = await supabase.auth.updateUser({ password: newPassword });
      if (authErr) throw authErr;

      // Remove the first_access flag from profile notes
      if (profileId) {
        const profile = await UserProfileApi.get(profileId).catch(() => null);
        if (profile?.notes) {
          const cleaned = profile.notes.replace('[primeiro_acesso]', '').trim();
          await UserProfileApi.update(profileId, { notes: cleaned }).catch(() => {});
        }
      }

      setStep('done');
    } catch (err) {
      setError(err.message ?? 'Erro ao trocar a senha.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v && step === 'done') onClose(); }}>
      <DialogContent className="max-w-md" onInteractOutside={(e) => e.preventDefault()} onEscapeKeyDown={(e) => { if (step !== 'done') e.preventDefault(); }}>
        {step === 'prompt' && (
          <>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <KeyRound className="w-5 h-5 text-indigo-600" />
                Bem-vindo ao EduGest!
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <p className="text-sm text-slate-600">
                Este é seu primeiro acesso. Deseja criar uma senha personalizada agora?
              </p>
              <p className="text-xs text-slate-400">
                Você pode pular e continuar usando a senha temporária. Mas recomendamos trocar para manter sua conta segura.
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
              <div className="space-y-1.5">
                <Label>Nova senha</Label>
                <div className="relative">
                  <Input
                    type={showPwd ? 'text' : 'password'}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Mínimo 6 caracteres"
                    className="pr-10"
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    onClick={() => setShowPwd(!showPwd)}
                  >
                    {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label>Confirmar senha</Label>
                <Input
                  type="password"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  placeholder="Repita a nova senha"
                />
              </div>

              {error && (
                <p className="text-sm text-red-500">{error}</p>
              )}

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
              Sua nova senha foi salva com sucesso. Bem-vindo ao EduGest!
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
