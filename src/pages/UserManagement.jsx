import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Shield, GraduationCap, Users, Briefcase, ClipboardList,
  Search, CheckCircle, XCircle, Clock, Eye,
  MoreVertical, UserCheck, UserX, Edit, Trash2, Plus,
  AlertTriangle, Copy, Check, KeyRound
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';
import ProfileCard from '@/components/usermanagement/ProfileCard';
import { UserProfileApi } from '@/api/supabaseApi';
import { createAuthUser, generateTempPassword, resetUserPassword, getAuthUserByEmail } from '@/lib/supabaseAdmin';
import { toast } from 'sonner';

const PROFILE_CONFIG = {
  administrador: { label: 'Administrador', color: 'bg-purple-100 text-purple-700 border-purple-200', icon: Shield,        dot: 'bg-purple-500' },
  coordenador:   { label: 'Coordenador',   color: 'bg-violet-100 text-violet-700 border-violet-200',  icon: Briefcase,    dot: 'bg-violet-500' },
  secretario:    { label: 'Secretário',    color: 'bg-amber-100 text-amber-700 border-amber-200',     icon: ClipboardList, dot: 'bg-amber-500' },
  professor:     { label: 'Professor',     color: 'bg-emerald-100 text-emerald-700 border-emerald-200', icon: Users,      dot: 'bg-emerald-500' },
  aluno:         { label: 'Aluno',         color: 'bg-blue-100 text-blue-700 border-blue-200',         icon: GraduationCap, dot: 'bg-blue-500' },
};

const STATUS_CONFIG = {
  pendente: { label: 'Pendente', color: 'bg-amber-100 text-amber-700 border-amber-200', icon: Clock },
  ativo:    { label: 'Ativo',    color: 'bg-emerald-100 text-emerald-700 border-emerald-200', icon: CheckCircle },
  inativo:  { label: 'Inativo',  color: 'bg-slate-100 text-slate-600 border-slate-200',  icon: XCircle },
  suspenso: { label: 'Suspenso', color: 'bg-red-100 text-red-700 border-red-200',        icon: AlertTriangle },
};

export default function UserManagement() {
  const queryClient = useQueryClient();
  const [search, setSearch]           = useState('');
  const [filterProfile, setFilterProfile] = useState('todos');
  const [filterStatus, setFilterStatus]   = useState('todos');
  const [selectedProfile, setSelectedProfile] = useState(null);
  const [editOpen, setEditOpen]       = useState(false);
  const [editForm, setEditForm]       = useState({});
  const [activeTab, setActiveTab]     = useState('todos');
  const [newUserOpen, setNewUserOpen] = useState(false);
  const [newUserForm, setNewUserForm] = useState({ profile_type: 'coordenador', status: 'ativo' });

  // State for showing the created credentials
  const [credentialsOpen, setCredentialsOpen] = useState(false);
  const [createdCredentials, setCreatedCredentials] = useState(null);
  const [copiedField, setCopiedField] = useState('');

  const { data: profiles = [], isLoading } = useQuery({
    queryKey: ['userProfiles'],
    queryFn: () => UserProfileApi.list('-created_at'),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => UserProfileApi.update(id, data),
    onSuccess: () => { queryClient.invalidateQueries(['userProfiles']); setEditOpen(false); },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => UserProfileApi.delete(id),
    onSuccess: () => queryClient.invalidateQueries(['userProfiles']),
  });

  const resetPasswordMutation = useMutation({
    mutationFn: async ({ userEmail, name }) => {
      const newPassword = generateTempPassword();
      // Lookup auth user ID by email
      const authUser = await getAuthUserByEmail(userEmail);
      if (!authUser?.id) throw new Error('Usuário não encontrado no sistema de autenticação.');
      await resetUserPassword(authUser.id, newPassword);
      // Mark profile for first-access password change
      const profiles = await UserProfileApi.filter({ user_email: userEmail });
      const profile = profiles[0];
      if (profile) {
        const notes = profile.notes || '';
        if (!notes.includes('[primeiro_acesso]')) {
          await UserProfileApi.update(profile.id, { notes: notes ? notes + ' [primeiro_acesso]' : '[primeiro_acesso]' });
        }
      }
      return { email: userEmail, password: newPassword, name };
    },
    onSuccess: (result) => {
      setCreatedCredentials(result);
      setCredentialsOpen(true);
    },
    onError: (err) => toast.error(err.message ?? 'Erro ao redefinir senha.'),
  });

  const handleResetPassword = (profile) => {
    if (!profile.user_email) {
      toast.error('E-mail não encontrado para este usuário.');
      return;
    }
    if (!confirm(`Redefinir senha de ${profile.full_name}? Uma nova senha temporária será gerada.`)) return;
    resetPasswordMutation.mutate({ userEmail: profile.user_email, name: profile.full_name });
  };

  const createMutation = useMutation({
    mutationFn: async (data) => {
      // 1. Gera senha temporária
      const tempPassword = generateTempPassword();

      // 2. Cria conta no Supabase Auth
      await createAuthUser(data.user_email, tempPassword);

      // 3. Salva perfil no banco com flag de primeiro acesso
      await UserProfileApi.create({
        ...data,
        notes: data.notes ? data.notes + ' [primeiro_acesso]' : '[primeiro_acesso]',
        approved_at: data.status === 'ativo' ? new Date().toISOString() : null,
      });

      return { email: data.user_email, password: tempPassword, name: data.full_name };
    },
    onSuccess: (result) => {
      queryClient.invalidateQueries(['userProfiles']);
      setNewUserOpen(false);
      setNewUserForm({ profile_type: 'coordenador', status: 'ativo' });
      // Show credentials dialog
      setCreatedCredentials(result);
      setCredentialsOpen(true);
    },
    onError: (err) => {
      toast.error(err.message ?? 'Erro ao criar usuário.');
    },
  });

  const handleCreateUser = (e) => {
    e.preventDefault();
    if (!newUserForm.user_email) { toast.error('Informe o e-mail do usuário.'); return; }
    if (!newUserForm.full_name)  { toast.error('Informe o nome do usuário.'); return; }
    createMutation.mutate(newUserForm);
  };

  const handleApprove = (profile) => {
    updateMutation.mutate({ id: profile.id, data: { status: 'ativo', approved_at: new Date().toISOString() } });
  };

  const handleSuspend = (profile) => {
    updateMutation.mutate({ id: profile.id, data: { status: 'suspenso' } });
  };

  const handleEdit = (profile) => {
    setEditForm({ ...profile });
    setEditOpen(true);
  };

  const handleSaveEdit = () => {
    updateMutation.mutate({ id: editForm.id, data: editForm });
  };

  const copyToClipboard = async (text, field) => {
    await navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(''), 2000);
  };

  const filtered = profiles.filter((p) => {
    const matchSearch  = !search || p.full_name?.toLowerCase().includes(search.toLowerCase()) || p.user_email?.toLowerCase().includes(search.toLowerCase());
    const matchProfile = filterProfile === 'todos' || p.profile_type === filterProfile;
    const matchStatus  = filterStatus  === 'todos' || p.status === filterStatus;
    const matchTab     = activeTab === 'todos' || (activeTab === 'pendentes' ? p.status === 'pendente' : p.status !== 'pendente');
    return matchSearch && matchProfile && matchStatus && matchTab;
  });

  const pendingCount = profiles.filter(p => p.status === 'pendente').length;

  const stats = Object.entries(PROFILE_CONFIG).map(([key, cfg]) => ({
    key, ...cfg, count: profiles.filter(p => p.profile_type === key).length,
  }));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Gestão de Usuários</h1>
          <p className="text-slate-500">Gerencie perfis, permissões e acessos ao sistema</p>
        </div>
        <Button className="bg-indigo-600 hover:bg-indigo-700" onClick={() => setNewUserOpen(true)}>
          <Plus className="w-4 h-4 mr-2" /> Novo Usuário
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {stats.map(({ key, label, color, icon: Icon, count, dot }) => (
          <button
            key={key}
            onClick={() => setFilterProfile(filterProfile === key ? 'todos' : key)}
            className={cn(
              'p-4 rounded-2xl border-2 text-left transition-all hover:shadow-md',
              filterProfile === key ? color : 'bg-white border-slate-200'
            )}
          >
            <div className="flex items-center gap-2 mb-2">
              <div className={cn('w-2 h-2 rounded-full', dot)} />
              <span className="text-xs font-medium text-slate-500">{label}</span>
            </div>
            <p className="text-2xl font-bold text-slate-900">{count}</p>
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex flex-col md:flex-row gap-3">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1">
            <TabsList className="bg-slate-100">
              <TabsTrigger value="todos">Todos</TabsTrigger>
              <TabsTrigger value="pendentes" className="relative">
                Pendentes
                {pendingCount > 0 && (
                  <span className="ml-1.5 px-1.5 py-0.5 bg-amber-500 text-white text-xs rounded-full">{pendingCount}</span>
                )}
              </TabsTrigger>
              <TabsTrigger value="ativos">Ativos</TabsTrigger>
            </TabsList>
          </Tabs>
          <div className="flex gap-2">
            <div className="relative flex-1 md:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input placeholder="Buscar usuário..." className="pl-9" value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-36"><SelectValue placeholder="Status" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Todos status</SelectItem>
                {Object.entries(STATUS_CONFIG).map(([k, v]) => (
                  <SelectItem key={k} value={k}>{v.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="overflow-x-auto">
          {isLoading ? (
            <div className="p-12 text-center text-slate-400">Carregando...</div>
          ) : filtered.length === 0 ? (
            <div className="p-12 text-center">
              <Users className="w-10 h-10 text-slate-300 mx-auto mb-3" />
              <p className="text-slate-500">Nenhum usuário encontrado</p>
            </div>
          ) : (
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-100">
                  <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Usuário</th>
                  <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3 hidden md:table-cell">Perfil</th>
                  <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3 hidden lg:table-cell">Departamento</th>
                  <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Status</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filtered.map((profile) => {
                  const pCfg = PROFILE_CONFIG[profile.profile_type] || PROFILE_CONFIG.aluno;
                  const sCfg = STATUS_CONFIG[profile.status] || STATUS_CONFIG.pendente;
                  const PIcon = pCfg.icon;
                  const SIcon = sCfg.icon;
                  return (
                    <tr key={profile.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <Avatar className="w-9 h-9">
                            <AvatarFallback className="bg-indigo-100 text-indigo-700 text-sm font-semibold">
                              {profile.full_name?.charAt(0) || '?'}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium text-slate-900 text-sm">{profile.full_name}</p>
                            <p className="text-xs text-slate-500">{profile.user_email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 hidden md:table-cell">
                        <Badge variant="outline" className={cn('gap-1.5 font-medium', pCfg.color)}>
                          <PIcon className="w-3 h-3" />{pCfg.label}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 hidden lg:table-cell">
                        <span className="text-sm text-slate-600">{profile.department || '—'}</span>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant="outline" className={cn('gap-1 font-medium', sCfg.color)}>
                          <SIcon className="w-3 h-3" />{sCfg.label}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1 justify-end">
                          {profile.status === 'pendente' && (
                            <Button size="sm" variant="outline" className="text-emerald-600 border-emerald-200 hover:bg-emerald-50 h-8 text-xs" onClick={() => handleApprove(profile)}>
                              <UserCheck className="w-3.5 h-3.5 mr-1" /> Aprovar
                            </Button>
                          )}
                          <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => setSelectedProfile(profile)}>
                            <Eye className="w-4 h-4 text-slate-400" />
                          </Button>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button size="icon" variant="ghost" className="h-8 w-8">
                                <MoreVertical className="w-4 h-4 text-slate-400" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => handleEdit(profile)}>
                                <Edit className="w-4 h-4 mr-2" /> Editar
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => handleResetPassword(profile)} className="text-indigo-600">
                                <KeyRound className="w-4 h-4 mr-2" /> Redefinir senha
                              </DropdownMenuItem>
                              {profile.status === 'ativo' && (
                                <DropdownMenuItem onClick={() => handleSuspend(profile)} className="text-amber-600">
                                  <UserX className="w-4 h-4 mr-2" /> Suspender
                                </DropdownMenuItem>
                              )}
                              {profile.status === 'suspenso' && (
                                <DropdownMenuItem onClick={() => handleApprove(profile)} className="text-emerald-600">
                                  <UserCheck className="w-4 h-4 mr-2" /> Reativar
                                </DropdownMenuItem>
                              )}
                              <DropdownMenuSeparator />
                              <DropdownMenuItem onClick={() => deleteMutation.mutate(profile.id)} className="text-red-600">
                                <Trash2 className="w-4 h-4 mr-2" /> Excluir
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Profile Detail */}
      {selectedProfile && (
        <ProfileCard profile={selectedProfile} profileConfig={PROFILE_CONFIG} statusConfig={STATUS_CONFIG} onClose={() => setSelectedProfile(null)} onApprove={handleApprove} onSuspend={handleSuspend} />
      )}

      {/* ── New User Dialog ──────────────────────────────── */}
      <Dialog open={newUserOpen} onOpenChange={setNewUserOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Novo Usuário</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-slate-500 -mt-2">
            Uma senha temporária será gerada e exibida para você compartilhar com o usuário.
            No primeiro acesso, ele poderá trocar a senha.
          </p>
          <form onSubmit={handleCreateUser} className="space-y-4 mt-2">
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <Label>Nome Completo *</Label>
                <Input value={newUserForm.full_name || ''} onChange={(e) => setNewUserForm({ ...newUserForm, full_name: e.target.value })} required className="mt-1" />
              </div>
              <div>
                <Label>E-mail *</Label>
                <Input type="email" value={newUserForm.user_email || ''} onChange={(e) => setNewUserForm({ ...newUserForm, user_email: e.target.value })} required className="mt-1" />
              </div>
              <div>
                <Label>Telefone</Label>
                <Input value={newUserForm.phone || ''} onChange={(e) => setNewUserForm({ ...newUserForm, phone: e.target.value })} className="mt-1" />
              </div>
              <div>
                <Label>Tipo de Perfil *</Label>
                <Select value={newUserForm.profile_type || 'coordenador'} onValueChange={(v) => setNewUserForm({ ...newUserForm, profile_type: v })}>
                  <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="administrador">Administrador</SelectItem>
                    <SelectItem value="coordenador">Coordenador</SelectItem>
                    <SelectItem value="secretario">Secretário</SelectItem>
                    <SelectItem value="professor">Professor</SelectItem>
                    <SelectItem value="aluno">Aluno</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Departamento</Label>
                <Input value={newUserForm.department || ''} onChange={(e) => setNewUserForm({ ...newUserForm, department: e.target.value })} className="mt-1" />
              </div>
              <div className="col-span-2">
                <Label>Observações</Label>
                <Input value={newUserForm.notes || ''} onChange={(e) => setNewUserForm({ ...newUserForm, notes: e.target.value })} className="mt-1" />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setNewUserOpen(false)}>Cancelar</Button>
              <Button type="submit" className="bg-indigo-600 hover:bg-indigo-700" disabled={createMutation.isPending}>
                {createMutation.isPending ? 'Criando...' : 'Criar Usuário'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* ── Credentials Dialog (shown after creation) ────── */}
      <Dialog open={credentialsOpen} onOpenChange={setCredentialsOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <KeyRound className="w-5 h-5 text-indigo-600" />
              Usuário criado com sucesso!
            </DialogTitle>
          </DialogHeader>

          {createdCredentials && (
            <div className="space-y-4">
              <p className="text-sm text-slate-600">
                Compartilhe as credenciais abaixo com <strong>{createdCredentials.name}</strong>.
                No primeiro acesso, o sistema vai pedir para trocar a senha.
              </p>

              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
                {/* Email */}
                <div>
                  <p className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-1">E-mail</p>
                  <div className="flex items-center gap-2">
                    <code className="flex-1 text-sm text-slate-800 bg-white border border-slate-200 rounded-lg px-3 py-2">
                      {createdCredentials.email}
                    </code>
                    <Button size="icon" variant="ghost" className="h-9 w-9 flex-shrink-0" onClick={() => copyToClipboard(createdCredentials.email, 'email')}>
                      {copiedField === 'email' ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4 text-slate-400" />}
                    </Button>
                  </div>
                </div>

                {/* Password */}
                <div>
                  <p className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-1">Senha temporária</p>
                  <div className="flex items-center gap-2">
                    <code className="flex-1 text-sm font-bold text-indigo-700 bg-indigo-50 border border-indigo-200 rounded-lg px-3 py-2 tracking-widest">
                      {createdCredentials.password}
                    </code>
                    <Button size="icon" variant="ghost" className="h-9 w-9 flex-shrink-0" onClick={() => copyToClipboard(createdCredentials.password, 'password')}>
                      {copiedField === 'password' ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4 text-slate-400" />}
                    </Button>
                  </div>
                </div>
              </div>

              <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
                <p className="text-xs text-amber-700">
                  Anote ou copie a senha agora — ela não será exibida novamente.
                  O usuário poderá trocá-la no primeiro acesso.
                </p>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button className="w-full bg-indigo-600 hover:bg-indigo-700" onClick={() => setCredentialsOpen(false)}>
              Entendido
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Edit Dialog ──────────────────────────────────── */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Editar Perfil</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div>
              <Label>Nome completo</Label>
              <Input value={editForm.full_name || ''} onChange={(e) => setEditForm({ ...editForm, full_name: e.target.value })} className="mt-1" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Perfil</Label>
                <Select value={editForm.profile_type} onValueChange={(v) => setEditForm({ ...editForm, profile_type: v })}>
                  <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {Object.entries(PROFILE_CONFIG).map(([k, v]) => (
                      <SelectItem key={k} value={k}>{v.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Status</Label>
                <Select value={editForm.status} onValueChange={(v) => setEditForm({ ...editForm, status: v })}>
                  <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {Object.entries(STATUS_CONFIG).map(([k, v]) => (
                      <SelectItem key={k} value={k}>{v.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <Label>Departamento / Turma</Label>
              <Input value={editForm.department || ''} onChange={(e) => setEditForm({ ...editForm, department: e.target.value })} className="mt-1" />
            </div>
            <div>
              <Label>Telefone</Label>
              <Input value={editForm.phone || ''} onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })} className="mt-1" />
            </div>
            <div>
              <Label>Observações</Label>
              <Input value={editForm.notes || ''} onChange={(e) => setEditForm({ ...editForm, notes: e.target.value })} className="mt-1" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditOpen(false)}>Cancelar</Button>
            <Button className="bg-indigo-600 hover:bg-indigo-700" onClick={handleSaveEdit} disabled={updateMutation.isPending}>Salvar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
