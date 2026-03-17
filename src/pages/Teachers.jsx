import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import PageHeader from '@/components/common/PageHeader';
import DataTable from '@/components/common/DataTable';
import StatusBadge from '@/components/common/StatusBadge';
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter 
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Eye, Edit, Trash2, Mail, Phone, BookOpen, Upload } from 'lucide-react';
import { toast } from 'sonner';
import BulkImportDialog from '@/components/common/BulkImportDialog';
import { usePermissions } from '@/components/hooks/usePermissions';
import { SubjectApi, TeacherApi, UserProfileApi } from '@/api/supabaseApi';

const TEACHER_SCHEMA = {
  type: 'object',
  properties: {
    full_name: { type: 'string' },
    email: { type: 'string' },
    phone: { type: 'string' },
    cpf: { type: 'string' },
    employee_id: { type: 'string' },
    education_level: { type: 'string' },
    degree_area: { type: 'string' },
    contract_type: { type: 'string' },
    hire_date: { type: 'string' },
  },
};
const TEACHER_PREVIEW_COLS = ['full_name', 'email', 'phone', 'cpf', 'degree_area', 'contract_type'];

// Mapeia os dados de um Teacher para um UserProfile
const mapTeacherToProfile = (teacher) => {
  const addr = teacher.address;
  const formattedAddress = addr
    ? [addr.street, addr.number, addr.complement, addr.neighborhood, addr.city, addr.state, addr.zip_code]
        .filter(Boolean)
        .join(', ')
    : '';

  // Mapa de status Teacher → UserProfile
  const statusMap = {
    ativo: 'ativo',
    inativo: 'inativo',
    licenca: 'ativo',
    ferias: 'ativo',
    afastado: 'inativo',
  };

  return {
    full_name: teacher.full_name || '',
    user_email: teacher.email || '',
    phone: teacher.phone || '',
    registration_number: teacher.employee_id || '',
    department: teacher.degree_area || '',
    avatar_url: teacher.photo_url || '',
    birth_date: teacher.birth_date || '',
    document_id: teacher.cpf || '',
    address: formattedAddress,
    profile_type: 'professor',
    status: statusMap[teacher.status] || 'ativo',
  };
};

// Sincroniza UserProfile ao criar/atualizar um Teacher
const syncUserProfile = async (teacherData) => {
  const profileData = mapTeacherToProfile(teacherData);
  const existing = await UserProfileApi.filter({ user_email: profileData.user_email, profile_type: 'professor' });
  if (existing && existing.length > 0) {
    await UserProfileApi.update(existing[0].id, profileData);
  } else {
    await UserProfileApi.create(profileData);
  }
};

export default function Teachers() {
  const { canDeleteTeacher } = usePermissions();
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [showImport, setShowImport] = useState(false);
  const [selectedTeacher, setSelectedTeacher] = useState(null);
  const [formData, setFormData] = useState({});
  
  const queryClient = useQueryClient();

  const { data: teachers = [], isLoading } = useQuery({
    queryKey: ['teachers'],
    queryFn: () => TeacherApi.list('-created_at'),
  });

  const { data: subjects = [] } = useQuery({
    queryKey: ['subjects'],
    queryFn: () => SubjectApi.list(),
  });

  const createMutation = useMutation({
    mutationFn: async (data) => {
      const teacher = await TeacherApi.create(data);
      await syncUserProfile(data);
      return teacher;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teachers'] });
      setShowForm(false);
      setFormData({});
      toast.success('Professor cadastrado com sucesso!');
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }) => {
      const teacher = await TeacherApi.update(id, data);
      await syncUserProfile(data);
      return teacher;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teachers'] });
      setShowForm(false);
      setFormData({});
      setSelectedTeacher(null);
      toast.success('Professor atualizado com sucesso!');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => TeacherApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teachers'] });
      toast.success('Professor removido com sucesso!');
    },
  });

  const bulkImportMutation = useMutation({
    mutationFn: async (rows) => {
      const normalized = rows.map(r => ({ ...r, status: r.status || 'ativo' }));
      await TeacherApi.bulkCreate(normalized);
      await Promise.all(normalized.map(r => syncUserProfile(r)));
      return normalized;
    },
    onSuccess: (normalized) => {
      queryClient.invalidateQueries({ queryKey: ['teachers'] });
      toast.success(`${normalized.length} professor(es) importado(s) com sucesso!`);
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (selectedTeacher) {
      updateMutation.mutate({ id: selectedTeacher.id, data: formData });
    } else {
      createMutation.mutate({ ...formData, status: 'ativo' });
    }
  };

  const handleEdit = (teacher) => {
    setSelectedTeacher(teacher);
    setFormData(teacher);
    setShowForm(true);
  };

  const filteredTeachers = teachers.filter(teacher =>
    teacher.full_name?.toLowerCase().includes(search.toLowerCase()) ||
    teacher.email?.toLowerCase().includes(search.toLowerCase())
  );

  const getSubjectNames = (subjectIds) => {
    if (!subjectIds || subjectIds.length === 0) return [];
    return subjectIds.map(id => subjects.find(s => s.id === id)?.name).filter(Boolean);
  };

  const columns = [
    {
      key: 'full_name',
      label: 'Professor',
      render: (row) => (
        <div className="flex items-center gap-3">
          <Avatar className="w-10 h-10">
            <AvatarImage src={row.photo_url} />
            <AvatarFallback className="bg-emerald-100 text-emerald-700">
              {row.full_name?.charAt(0)}
            </AvatarFallback>
          </Avatar>
          <div>
            <p className="font-medium text-slate-900">{row.full_name}</p>
            <p className="text-sm text-slate-500">{row.employee_id || 'Sem matrícula'}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'email',
      label: 'Contato',
      render: (row) => (
        <div className="space-y-1">
          <p className="text-sm flex items-center gap-1">
            <Mail className="w-3 h-3 text-slate-400" />
            {row.email}
          </p>
          <p className="text-sm flex items-center gap-1">
            <Phone className="w-3 h-3 text-slate-400" />
            {row.phone || '-'}
          </p>
        </div>
      ),
    },
    {
      key: 'subject_ids',
      label: 'Disciplinas',
      render: (row) => {
        const subjectNames = getSubjectNames(row.subject_ids);
        return (
          <div className="flex flex-wrap gap-1">
            {subjectNames.length > 0 ? (
              subjectNames.slice(0, 2).map((name, idx) => (
                <Badge key={idx} variant="secondary" className="text-xs">
                  {name}
                </Badge>
              ))
            ) : (
              <span className="text-slate-400 text-sm">-</span>
            )}
            {subjectNames.length > 2 && (
              <Badge variant="secondary" className="text-xs">
                +{subjectNames.length - 2}
              </Badge>
            )}
          </div>
        );
      },
    },
    {
      key: 'contract_type',
      label: 'Contrato',
      render: (row) => {
        const types = {
          clt: 'CLT',
          pj: 'PJ',
          temporario: 'Temporário',
          estagiario: 'Estagiário',
        };
        return <span className="text-slate-600">{types[row.contract_type] || '-'}</span>;
      },
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'actions',
      label: 'Ações',
      render: (row) => (
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" onClick={() => handleEdit(row)}>
            <Edit className="w-4 h-4 text-slate-500" />
          </Button>
          {canDeleteTeacher && (
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => {
                if (confirm('Tem certeza que deseja excluir este professor?')) {
                  deleteMutation.mutate(row.id);
                }
              }}
            >
              <Trash2 className="w-4 h-4 text-rose-500" />
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Professores</h1>
          <p className="text-slate-500">{teachers.length} professores cadastrados</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setShowImport(true)}>
            <Upload className="w-4 h-4 mr-2" /> Importar CSV/Excel
          </Button>
          <Button className="bg-indigo-600 hover:bg-indigo-700" onClick={() => { setSelectedTeacher(null); setFormData({}); setShowForm(true); }}>
            + Novo Professor
          </Button>
        </div>
      </div>

      <DataTable
        columns={columns}
        data={filteredTeachers}
        isLoading={isLoading}
        searchPlaceholder="Buscar por nome ou e-mail..."
        searchValue={search}
        onSearchChange={setSearch}
        emptyMessage="Nenhum professor encontrado"
      />

      {/* Bulk Import */}
      <BulkImportDialog
        open={showImport}
        onOpenChange={setShowImport}
        label="Professores"
        schema={TEACHER_SCHEMA}
        previewColumns={TEACHER_PREVIEW_COLS}
        onImport={(rows) => bulkImportMutation.mutateAsync(rows)}
        isImporting={bulkImportMutation.isPending}
      />

      {/* Form Modal */}
      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {selectedTeacher ? 'Editar Professor' : 'Novo Professor'}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <Label>Nome Completo *</Label>
                <Input
                  value={formData.full_name || ''}
                  onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label>Matrícula Funcional</Label>
                <Input
                  value={formData.employee_id || ''}
                  onChange={(e) => setFormData({ ...formData, employee_id: e.target.value })}
                />
              </div>
              <div>
                <Label>CPF</Label>
                <Input
                  value={formData.cpf || ''}
                  onChange={(e) => setFormData({ ...formData, cpf: e.target.value })}
                />
              </div>
              <div>
                <Label>E-mail *</Label>
                <Input
                  type="email"
                  value={formData.email || ''}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label>Telefone *</Label>
                <Input
                  value={formData.phone || ''}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label>Data de Nascimento</Label>
                <Input
                  type="date"
                  value={formData.birth_date || ''}
                  onChange={(e) => setFormData({ ...formData, birth_date: e.target.value })}
                />
              </div>
              <div>
                <Label>Gênero</Label>
                <Select
                  value={formData.gender || ''}
                  onValueChange={(value) => setFormData({ ...formData, gender: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="masculino">Masculino</SelectItem>
                    <SelectItem value="feminino">Feminino</SelectItem>
                    <SelectItem value="outro">Outro</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Formação</Label>
                <Select
                  value={formData.education_level || ''}
                  onValueChange={(value) => setFormData({ ...formData, education_level: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="graduacao">Graduação</SelectItem>
                    <SelectItem value="especializacao">Especialização</SelectItem>
                    <SelectItem value="mestrado">Mestrado</SelectItem>
                    <SelectItem value="doutorado">Doutorado</SelectItem>
                    <SelectItem value="pos_doutorado">Pós-Doutorado</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Área de Formação</Label>
                <Input
                  value={formData.degree_area || ''}
                  onChange={(e) => setFormData({ ...formData, degree_area: e.target.value })}
                />
              </div>
              <div>
                <Label>Tipo de Contrato</Label>
                <Select
                  value={formData.contract_type || ''}
                  onValueChange={(value) => setFormData({ ...formData, contract_type: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="clt">CLT</SelectItem>
                    <SelectItem value="pj">PJ</SelectItem>
                    <SelectItem value="temporario">Temporário</SelectItem>
                    <SelectItem value="estagiario">Estagiário</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Carga Horária Semanal</Label>
                <Input
                  type="number"
                  value={formData.workload_hours || ''}
                  onChange={(e) => setFormData({ ...formData, workload_hours: Number(e.target.value) })}
                />
              </div>
              <div>
                <Label>Data de Admissão</Label>
                <Input
                  type="date"
                  value={formData.hire_date || ''}
                  onChange={(e) => setFormData({ ...formData, hire_date: e.target.value })}
                />
              </div>
              <div>
                <Label>Status</Label>
                <Select
                  value={formData.status || 'ativo'}
                  onValueChange={(value) => setFormData({ ...formData, status: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ativo">Ativo</SelectItem>
                    <SelectItem value="inativo">Inativo</SelectItem>
                    <SelectItem value="licenca">Licença</SelectItem>
                    <SelectItem value="ferias">Férias</SelectItem>
                    <SelectItem value="afastado">Afastado</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="col-span-2">
                <Label>Observações</Label>
                <Textarea
                  value={formData.notes || ''}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  rows={3}
                />
              </div>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
                Cancelar
              </Button>
              <Button type="submit" className="bg-indigo-600 hover:bg-indigo-700" disabled={createMutation.isPending}>
                {selectedTeacher ? 'Salvar Alterações' : 'Cadastrar Professor'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}