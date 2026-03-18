import React, { useState } from 'react';
import { useAuth } from '@/lib/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { School, Loader2, AlertCircle } from 'lucide-react';

export default function Login() {
  const { signIn } = useAuth();
  const [email, setEmail]     = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email || !password) { setError('Preencha e-mail e senha.'); return; }
    setLoading(true);
    try {
      await signIn(email, password);
      sessionStorage.setItem('just_logged_in', 'true');
      // Após login bem-sucedido, faz reload para limpar a URL /login
      window.location.href = '/';
    } catch (err) {
      setError(err.message ?? 'E-mail ou senha incorretos.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-sm">

        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-indigo-600 flex items-center justify-center mb-4">
            <School className="w-9 h-9 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white">Project WG</h1>
          <p className="text-slate-400 mt-1">Sistema de Gestão Escolar</p>
        </div>

        <div className="bg-slate-800 border border-slate-700 rounded-2xl p-8 shadow-xl">
          <h2 className="text-white text-xl font-semibold mb-6">Entrar</h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="email" className="text-slate-300 text-sm">E-mail</Label>
              <Input
                id="email" type="email"
                value={email} onChange={(e) => setEmail(e.target.value.toLowerCase().trim())}
                placeholder="seu@email.com" autoComplete="email"
                className="bg-slate-700 border-slate-600 text-white placeholder-slate-500 focus:border-indigo-500"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="password" className="text-slate-300 text-sm">Senha</Label>
              <Input
                id="password" type="password"
                value={password} onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••" autoComplete="current-password"
                className="bg-slate-700 border-slate-600 text-white placeholder-slate-500 focus:border-indigo-500"
              />
            </div>

            {error && (
              <div className="flex items-start gap-2 bg-red-900/40 border border-red-700 rounded-lg p-3">
                <AlertCircle className="w-4 h-4 text-red-400 mt-0.5 flex-shrink-0" />
                <p className="text-red-300 text-sm">{error}</p>
              </div>
            )}

            <Button type="submit" disabled={loading}
              className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-medium h-11 mt-2">
              {loading
                ? <><Loader2 className="w-4 h-4 animate-spin mr-2" />Entrando…</>
                : 'Entrar'
              }
            </Button>
          </form>
        </div>

        <p className="text-center text-slate-600 text-xs mt-6">
          Project WG © {new Date().getFullYear()}
        </p>
      </div>
    </div>
  );
}
