import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import PageHeader from '@/components/common/PageHeader';
import StatusBadge from '@/components/common/StatusBadge';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter 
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
import { ClassApi, TeacherApi } from '@/api/supabaseApi';

export default function Classes() {
  const [showForm, setShowForm] = useState(false);
  const [selectedClass, setSelectedClass] = useState(null);
  const [formData, setFormData] = useState({});
  
  const queryClient = useQueryClient();

  const { data: classes = [], isLoading } = useQuery({
    queryKey: ['classes'],
    queryFn: () => ClassApi.list('-created_at'),
  });

  const { data: teachers = [] } = useQuery({
    queryKey: ['teachers'],
    queryFn: () => TeacherApi.list(),
  });

  const createMutation = useMutation({
    mutationFn: (data) => ClassApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['classes'] });
      setShowForm(false);
      setFormData({});
      toast.success('Turma criada com sucesso!');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => ClassApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['classes'] });
      setShowForm(false);
      setFormData({});
      setSelectedClass(null);
      toast.success('Turma atualizada com sucesso!');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => ClassApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['classes'] });
      toast.success('Turma removida com sucesso!');
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (selectedClass) {
      updateMutation.mutate({ id: selectedClass.id, data: formData });
    } else {
      createMutation.mutate({ ...formData, status: 'ativa', current_students: 0 });
    }
  };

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
    const teacher = teachers.find(t => t.id === id);
    return teacher?.full_name || 'Não definido';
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
          backTo="/Dashboard"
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
                      if (confirm('Tem certeza que deseja excluir esta turma?')) {
                        deleteMutation.mutate(cls.id);
                      }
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
                <Label>Coordenador</Label>
                <Select
                  value={formData.coordinator_id || ''}
                  onValueChange={(value) => setFormData({ ...formData, coordinator_id: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione" />
                  </SelectTrigger>
                  <SelectContent>
                    {teachers.map((teacher) => (
                      <SelectItem key={teacher.id} value={teacher.id}>
                        {teacher.full_name}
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
              <Button type="submit" className="bg-indigo-600 hover:bg-indigo-700" disabled={createMutation.isPending}>
                {selectedClass ? 'Salvar Alterações' : 'Criar Turma'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}