import React, { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import PageHeader from '@/components/common/PageHeader';
import StatusBadge from '@/components/common/StatusBadge';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Users, Clock, MapPin, Edit, Trash2, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from "@/lib/utils";
import { ClassApi, TeacherApi, UserProfileApi } from '@/api/supabaseApi';
import { useWindowStore } from '@/lib/stores/windowStore';

export default function Classes() {
  const [showForm, setShowForm] = useState(false);
  const [selectedClass, setSelectedClass] = useState(null);
  const [formData, setFormData] = useState({});
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteConfirmed, setDeleteConfirmed] = useState(false);
  
  const queryClient = useQueryClient();

  const { data: classes = [], isLoading } = useQuery({
    queryKey: ['classes'],
    queryFn: () => ClassApi.list('-created_at'),
  });

  const { data: teachers = [] } = useQuery({
    queryKey: ['teachers'],
    queryFn: () => TeacherApi.list(),
  });

  // Fetch coordinators/admins from user_profiles so they appear in the coordinator dropdown
  const { data: staffProfiles = [] } = useQuery({
    queryKey: ['staff-profiles'],
    queryFn: async () => {
      const all = await UserProfileApi.list();
      return all.filter(p => ['coordenador', 'administrador'].includes(p.profile_type));
    },
  });

  // Merge teachers + staff into a unified coordinator list (deduplicated by email)
  const coordinatorOptions = useMemo(() => {
    const map = new Map();
    teachers.forEach(t => map.set(t.email, { id: t.id, full_name: t.full_name, email: t.email, source: 'teacher' }));
    staffProfiles.forEach(p => {
      if (!map.has(p.user_email)) {
        map.set(p.user_email, { id: p.id, full_name: p.full_name, email: p.user_email, source: 'profile' });
      }
    });
    return Array.from(map.values());
  }, [teachers, staffProfiles]);

  const createMutation = useMutation({
    mutationFn: (data) => ClassApi.create(data),
    retry: false,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['classes'] });
      setShowForm(false);
      setFormData({});
      toast.success('Turma criada com sucesso!');
    },
    onError: (err) => {
      toast.error(err.message ?? 'Erro ao criar turma.');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => ClassApi.update(id, data),
    retry: false,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['classes'] });
      setShowForm(false);
      setFormData({});
      setSelectedClass(null);
      toast.success('Turma atualizada com sucesso!');
    },
    onError: (err) => {
      toast.error(err.message ?? 'Erro ao atualizar turma.');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => ClassApi.delete(id),
    retry: false,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['classes'] });
      toast.success('Turma removida com sucesso!');
    },
    onError: (err) => {
      toast.error(err.message ?? 'Erro ao remover turma.');
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = { ...formData };
    if (!payload.coordinator_id) {
      toast.error('Selecione um coordenador para a turma.');
      return;
    }
    if (!payload.start_date) payload.start_date = null;
    if (!payload.end_date) payload.end_date = null;
    if (!payload.classroom) payload.classroom = null;
    // Ensure defaults for NOT NULL columns that have display-only defaults
    if (!payload.year) payload.year = new Date().getFullYear();
    if (!payload.max_students) payload.max_students = 40;

    if (selectedClass) {
      updateMutation.mutate({ id: selectedClass.id, data: payload });
    } else {
      createMutation.mutate({ ...payload, status: 'ativa', current_students: 0 });
    }
  };

  const isSaving = createMutation.isPending || updateMutation.isPending;

  const handleEdit = (cls) => {
    setSelectedClass(cls);
    setFormData(cls);
    setShowForm(true);
  };

  const shiftColors = {
    matutino: 'bg-amber-100 text-amber-700 border-amber-200',
    vespertino: 'bg-blue-100 text-blue-700 border-blue-200',
    noturno: 'bg-purple-100 text-purple-700 border-purple-200',
    integral: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  };

  const shiftLabels = {
    matutino: 'Matutino',
    vespertino: 'Vespertino',
    noturno: 'Noturno',
    integral: 'Integral',
  };

  const getCoordinatorName = (id) => {
    const person = coordinatorOptions.find(p => p.id === id);
    return person?.full_name || 'Não definido';
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
          backAction={() => {
            const store = useWindowStore.getState();
            store.closeWindow('classes');
            store.openWindow({ id: 'dashboard', title: 'Dashboard', key: 'dashboard', page: 'Dashboard' });
          }}
          backLabel="Dashboard"
        title="Turmas"
        subtitle={`${classes.length} turmas cadastradas`}
        action={() => { setSelectedClass(null); setFormData({}); setShowForm(true); }}
        actionLabel="Nova Turma"
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {classes.map((cls) => (
          <Card key={cls.id} className="hover:shadow-lg transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-lg">{cls.name}</CardTitle>
                  <p className="text-sm text-slate-500">{cls.grade_level} - {cls.year}</p>
                </div>
                <Badge variant="outline" className={shiftColors[cls.shift]}>
                  {shiftLabels[cls.shift]}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-6 text-sm">
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-slate-400" />
                  <span>{cls.current_students || 0}/{cls.max_students || 40}</span>
                </div>
                {cls.classroom && (
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-slate-400" />
                    <span>{cls.classroom}</span>
                  </div>
                )}
              </div>

              <div className="pt-2 border-t border-slate-100">
                <p className="text-xs text-slate-500">Coordenador</p>
                <p className="text-sm font-medium">{getCoordinatorName(cls.coordinator_id)}</p>
              </div>

              <div className="flex items-center justify-between pt-2">
                <StatusBadge status={cls.status} />
                <div className="flex items-center gap-1">
                  <Button variant="ghost" size="icon" onClick={() => handleEdit(cls)}>
                    <Edit className="w-4 h-4 text-slate-500" />
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    onClick={() => {
                      setDeleteTarget(cls);
                      setDeleteConfirmed(false);
                    }}
                  >
                    <Trash2 className="w-4 h-4 text-rose-500" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}

        {classes.length === 0 && (
          <div className="col-span-full flex items-center justify-center h-48 text-slate-500">
            Nenhuma turma cadastrada
          </div>
        )}
      </div>

      {/* Form Modal */}
      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {selectedClass ? 'Editar Turma' : 'Nova Turma'}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label>Nome da Turma *</Label>
              <Input
                placeholder="Ex: 9º Ano A"
                value={formData.name || ''}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Série/Ano *</Label>
                <Input
                  placeholder="Ex: 9º Ano"
                  value={formData.grade_level || ''}
                  onChange={(e) => setFormData({ ...formData, grade_level: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label>Ano Letivo *</Label>
                <Input
                  type="number"
                  placeholder="2024"
                  value={formData.year || new Date().getFullYear()}
                  onChange={(e) => setFormData({ ...formData, year: Number(e.target.value) })}
                  required
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Turno *</Label>
                <Select
                  value={formData.shift || ''}
                  onValueChange={(value) => setFormData({ ...formData, shift: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="matutino">Matutino</SelectItem>
                    <SelectItem value="vespertino">Vespertino</SelectItem>
                    <SelectItem value="noturno">Noturno</SelectItem>
                    <SelectItem value="integral">Integral</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Sala</Label>
                <Input
                  placeholder="Ex: Sala 10"
                  value={formData.classroom || ''}
                  onChange={(e) => setFormData({ ...formData, classroom: e.target.value })}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Máximo de Alunos</Label>
                <Input
                  type="number"
                  value={formData.max_students || 40}
                  onChange={(e) => setFormData({ ...formData, max_students: Number(e.target.value) })}
                />
              </div>
              <div>
                <Label>Coordenador *</Label>
                <Select
                  value={formData.coordinator_id || ''}
                  onValueChange={(value) => setFormData({ ...formData, coordinator_id: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione" />
                  </SelectTrigger>
                  <SelectContent>
                    {coordinatorOptions.map((person) => (
                      <SelectItem key={person.id} value={person.id}>
                        {person.full_name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Data de Início</Label>
                <Input
                  type="date"
                  value={formData.start_date || ''}
                  onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                />
              </div>
              <div>
                <Label>Data de Término</Label>
                <Input
                  type="date"
                  value={formData.end_date || ''}
                  onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                />
              </div>
            </div>
            {selectedClass && (
              <div>
                <Label>Status</Label>
                <Select
                  value={formData.status || 'ativa'}
                  onValueChange={(value) => setFormData({ ...formData, status: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ativa">Ativa</SelectItem>
                    <SelectItem value="encerrada">Encerrada</SelectItem>
                    <SelectItem value="suspensa">Suspensa</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
                Cancelar
              </Button>
              <Button type="submit" className="bg-indigo-600 hover:bg-indigo-700" disabled={isSaving}>
                {isSaving ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Salvando...</> : (selectedClass ? 'Salvar Alterações' : 'Criar Turma')}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
      {/* ── Delete Confirmation Dialog ── */}
      <Dialog open={!!deleteTarget} onOpenChange={(open) => { if (!open) { setDeleteTarget(null); setDeleteConfirmed(false); } }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Excluir Turma</DialogTitle>
            <DialogDescription>
              Você está prestes a excluir a turma <strong>{deleteTarget?.name}</strong>. Esta ação não pode ser desfeita.
            </DialogDescription>
          </DialogHeader>
          <div className="flex items-start gap-3 py-4">
            <input
              type="checkbox"
              id="confirm-delete"
              checked={deleteConfirmed}
              onChange={(e) => setDeleteConfirmed(e.target.checked)}
              className="mt-1 h-4 w-4 rounded border-slate-300 text-rose-600 focus:ring-rose-500"
            />
            <label htmlFor="confirm-delete" className="text-sm text-slate-600 cursor-pointer select-none">
              Entendo que esta ação é <strong className="text-rose-600">irreversível</strong> e todos os dados da turma serão apagados permanentemente.
            </label>
          </div>
          <DialogFooter className="flex gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => { setDeleteTarget(null); setDeleteConfirmed(false); }}>
              Cancelar
            </Button>
            <Button
              variant="destructive"
              disabled={!deleteConfirmed || deleteMutation.isPending}
              onClick={() => {
                deleteMutation.mutate(deleteTarget.id, {
                  onSuccess: () => { setDeleteTarget(null); setDeleteConfirmed(false); }
                });
              }}
            >
              {deleteMutation.isPending ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Excluindo...</> : 'Excluir Turma'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}