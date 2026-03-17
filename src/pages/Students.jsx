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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Eye, Edit, Trash2, Mail, Phone, MapPin, User, Heart, GraduationCap, Upload } from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';
import BulkImportDialog from '@/components/common/BulkImportDialog';
import { ClassApi, StudentApi } from '@/api/supabaseApi';

const STUDENT_SCHEMA = {
  type: 'object',
  properties: {
    full_name: { type: 'string' },
    birth_date: { type: 'string' },
    cpf: { type: 'string' },
    email: { type: 'string' },
    phone: { type: 'string' },
    gender: { type: 'string' },
    current_grade: { type: 'string' },
    shift: { type: 'string' },
    guardian_name: { type: 'string' },
    guardian_phone: { type: 'string' },
  },
};
const STUDENT_PREVIEW_COLS = ['full_name', 'birth_date', 'cpf', 'email', 'current_grade', 'shift', 'guardian_name'];

export default function Students() {
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [showImport, setShowImport] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [formData, setFormData] = useState({});
  
  const queryClient = useQueryClient();

  const { data: students = [], isLoading } = useQuery({
    queryKey: ['students'],
    queryFn: () => StudentApi.list('-created_at'),
  });

  const { data: classes = [] } = useQuery({
    queryKey: ['classes'],
    queryFn: () => ClassApi.list(),
  });

  const createMutation = useMutation({
    mutationFn: (data) => StudentApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['students'] });
      setShowForm(false);
      setFormData({});
      toast.success('Aluno cadastrado com sucesso!');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => StudentApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['students'] });
      setShowForm(false);
      setFormData({});
      setSelectedStudent(null);
      toast.success('Aluno atualizado com sucesso!');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => StudentApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['students'] });
      toast.success('Aluno removido com sucesso!');
    },
  });

  const bulkImportMutation = useMutation({
    mutationFn: (rows) => StudentApi.bulkCreate(rows.map(r => ({ ...r, enrollment_status: r.enrollment_status || 'pendente' }))),
    onSuccess: (_, rows) => {
      queryClient.invalidateQueries({ queryKey: ['students'] });
      toast.success(`${rows.length} aluno(s) importado(s) com sucesso!`);
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (selectedStudent) {
      updateMutation.mutate({ id: selectedStudent.id, data: formData });
    } else {
      createMutation.mutate({ ...formData, enrollment_status: 'pendente' });
    }
  };

  const handleEdit = (student) => {
    setSelectedStudent(student);
    setFormData(student);
    setShowForm(true);
  };

  const handleView = (student) => {
    setSelectedStudent(student);
    setShowDetails(true);
  };

  const filteredStudents = students.filter(student =>
    student.full_name?.toLowerCase().includes(search.toLowerCase()) ||
    student.registration_number?.toLowerCase().includes(search.toLowerCase()) ||
    student.email?.toLowerCase().includes(search.toLowerCase())
  );

  const columns = [
    {
      key: 'full_name',
      label: 'Aluno',
      render: (row) => (
        <div className="flex items-center gap-3">
          <Avatar className="w-10 h-10">
            <AvatarImage src={row.photo_url} />
            <AvatarFallback className="bg-indigo-100 text-indigo-700">
              {row.full_name?.charAt(0)}
            </AvatarFallback>
          </Avatar>
          <div>
            <p className="font-medium text-slate-900">{row.full_name}</p>
            <p className="text-sm text-slate-500">{row.registration_number || 'Sem matrícula'}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'current_grade',
      label: 'Série/Turma',
      render: (row) => (
        <span className="text-slate-600">{row.current_grade || '-'}</span>
      ),
    },
    {
      key: 'shift',
      label: 'Turno',
      render: (row) => {
        const shifts = {
          matutino: 'Matutino',
          vespertino: 'Vespertino',
          noturno: 'Noturno',
          integral: 'Integral',
        };
        return <span className="text-slate-600">{shifts[row.shift] || '-'}</span>;
      },
    },
    {
      key: 'guardian_name',
      label: 'Responsável',
      render: (row) => (
        <span className="text-slate-600">{row.guardian_name || '-'}</span>
      ),
    },
    {
      key: 'enrollment_status',
      label: 'Status',
      render: (row) => <StatusBadge status={row.enrollment_status} />,
    },
    {
      key: 'actions',
      label: 'Ações',
      render: (row) => (
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" onClick={(e) => { e.stopPropagation(); handleView(row); }}>
            <Eye className="w-4 h-4 text-slate-500" />
          </Button>
          <Button variant="ghost" size="icon" onClick={(e) => { e.stopPropagation(); handleEdit(row); }}>
            <Edit className="w-4 h-4 text-slate-500" />
          </Button>
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={(e) => { 
              e.stopPropagation(); 
              if (confirm('Tem certeza que deseja excluir este aluno?')) {
                deleteMutation.mutate(row.id);
              }
            }}
          >
            <Trash2 className="w-4 h-4 text-rose-500" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Alunos</h1>
          <p className="text-slate-500">{students.length} alunos cadastrados</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setShowImport(true)}>
            <Upload className="w-4 h-4 mr-2" /> Importar CSV/Excel
          </Button>
          <Button className="bg-indigo-600 hover:bg-indigo-700" onClick={() => { setSelectedStudent(null); setFormData({}); setShowForm(true); }}>
            + Novo Aluno
          </Button>
        </div>
      </div>

      <DataTable
        columns={columns}
        data={filteredStudents}
        isLoading={isLoading}
        searchPlaceholder="Buscar por nome, matrícula ou e-mail..."
        searchValue={search}
        onSearchChange={setSearch}
        emptyMessage="Nenhum aluno encontrado"
      />

      {/* Form Modal */}
      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {selectedStudent ? 'Editar Aluno' : 'Novo Aluno'}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-6">
            <Tabs defaultValue="personal" className="w-full">
              <TabsList className="grid grid-cols-4 w-full">
                <TabsTrigger value="personal">Pessoal</TabsTrigger>
                <TabsTrigger value="address">Endereço</TabsTrigger>
                <TabsTrigger value="guardian">Responsável</TabsTrigger>
                <TabsTrigger value="academic">Acadêmico</TabsTrigger>
              </TabsList>

              <TabsContent value="personal" className="space-y-4 mt-4">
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
                    <Label>Data de Nascimento *</Label>
                    <Input
                      type="date"
                      value={formData.birth_date || ''}
                      onChange={(e) => setFormData({ ...formData, birth_date: e.target.value })}
                      required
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
                        <SelectItem value="nao_informado">Não informado</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>CPF</Label>
                    <Input
                      value={formData.cpf || ''}
                      onChange={(e) => setFormData({ ...formData, cpf: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label>RG</Label>
                    <Input
                      value={formData.rg || ''}
                      onChange={(e) => setFormData({ ...formData, rg: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label>E-mail</Label>
                    <Input
                      type="email"
                      value={formData.email || ''}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label>Telefone</Label>
                    <Input
                      value={formData.phone || ''}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    />
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="address" className="space-y-4 mt-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <Label>Rua</Label>
                    <Input
                      value={formData.address?.street || ''}
                      onChange={(e) => setFormData({ 
                        ...formData, 
                        address: { ...formData.address, street: e.target.value } 
                      })}
                    />
                  </div>
                  <div>
                    <Label>Número</Label>
                    <Input
                      value={formData.address?.number || ''}
                      onChange={(e) => setFormData({ 
                        ...formData, 
                        address: { ...formData.address, number: e.target.value } 
                      })}
                    />
                  </div>
                  <div>
                    <Label>Complemento</Label>
                    <Input
                      value={formData.address?.complement || ''}
                      onChange={(e) => setFormData({ 
                        ...formData, 
                        address: { ...formData.address, complement: e.target.value } 
                      })}
                    />
                  </div>
                  <div>
                    <Label>Bairro</Label>
                    <Input
                      value={formData.address?.neighborhood || ''}
                      onChange={(e) => setFormData({ 
                        ...formData, 
                        address: { ...formData.address, neighborhood: e.target.value } 
                      })}
                    />
                  </div>
                  <div>
                    <Label>Cidade</Label>
                    <Input
                      value={formData.address?.city || ''}
                      onChange={(e) => setFormData({ 
                        ...formData, 
                        address: { ...formData.address, city: e.target.value } 
                      })}
                    />
                  </div>
                  <div>
                    <Label>Estado</Label>
                    <Input
                      value={formData.address?.state || ''}
                      onChange={(e) => setFormData({ 
                        ...formData, 
                        address: { ...formData.address, state: e.target.value } 
                      })}
                    />
                  </div>
                  <div>
                    <Label>CEP</Label>
                    <Input
                      value={formData.address?.zip_code || ''}
                      onChange={(e) => setFormData({ 
                        ...formData, 
                        address: { ...formData.address, zip_code: e.target.value } 
                      })}
                    />
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="guardian" className="space-y-4 mt-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <Label>Nome do Responsável *</Label>
                    <Input
                      value={formData.guardian_name || ''}
                      onChange={(e) => setFormData({ ...formData, guardian_name: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <Label>Parentesco</Label>
                    <Select
                      value={formData.guardian_relationship || ''}
                      onValueChange={(value) => setFormData({ ...formData, guardian_relationship: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pai">Pai</SelectItem>
                        <SelectItem value="mae">Mãe</SelectItem>
                        <SelectItem value="avo">Avô/Avó</SelectItem>
                        <SelectItem value="tio">Tio/Tia</SelectItem>
                        <SelectItem value="outro">Outro</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>CPF do Responsável</Label>
                    <Input
                      value={formData.guardian_cpf || ''}
                      onChange={(e) => setFormData({ ...formData, guardian_cpf: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label>Telefone do Responsável *</Label>
                    <Input
                      value={formData.guardian_phone || ''}
                      onChange={(e) => setFormData({ ...formData, guardian_phone: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <Label>E-mail do Responsável</Label>
                    <Input
                      type="email"
                      value={formData.guardian_email || ''}
                      onChange={(e) => setFormData({ ...formData, guardian_email: e.target.value })}
                    />
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="academic" className="space-y-4 mt-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Matrícula</Label>
                    <Input
                      value={formData.registration_number || ''}
                      onChange={(e) => setFormData({ ...formData, registration_number: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label>Série/Ano</Label>
                    <Input
                      value={formData.current_grade || ''}
                      onChange={(e) => setFormData({ ...formData, current_grade: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label>Turno</Label>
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
                    <Label>Status</Label>
                    <Select
                      value={formData.enrollment_status || 'pendente'}
                      onValueChange={(value) => setFormData({ ...formData, enrollment_status: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ativo">Ativo</SelectItem>
                        <SelectItem value="inativo">Inativo</SelectItem>
                        <SelectItem value="pendente">Pendente</SelectItem>
                        <SelectItem value="transferido">Transferido</SelectItem>
                        <SelectItem value="formado">Formado</SelectItem>
                        <SelectItem value="evadido">Evadido</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Data de Matrícula</Label>
                    <Input
                      type="date"
                      value={formData.enrollment_date || ''}
                      onChange={(e) => setFormData({ ...formData, enrollment_date: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label>Bolsa (%)</Label>
                    <Input
                      type="number"
                      min="0"
                      max="100"
                      value={formData.scholarship_percentage || 0}
                      onChange={(e) => setFormData({ ...formData, scholarship_percentage: Number(e.target.value) })}
                    />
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
              </TabsContent>
            </Tabs>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
                Cancelar
              </Button>
              <Button type="submit" className="bg-indigo-600 hover:bg-indigo-700" disabled={createMutation.isPending}>
                {selectedStudent ? 'Salvar Alterações' : 'Cadastrar Aluno'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Bulk Import */}
      <BulkImportDialog
        open={showImport}
        onOpenChange={setShowImport}
        label="Alunos"
        schema={STUDENT_SCHEMA}
        previewColumns={STUDENT_PREVIEW_COLS}
        onImport={(rows) => bulkImportMutation.mutateAsync(rows)}
        isImporting={bulkImportMutation.isPending}
      />

      {/* Details Modal */}
      <Dialog open={showDetails} onOpenChange={setShowDetails}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Detalhes do Aluno</DialogTitle>
          </DialogHeader>
          {selectedStudent && (
            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <Avatar className="w-20 h-20">
                  <AvatarImage src={selectedStudent.photo_url} />
                  <AvatarFallback className="bg-indigo-100 text-indigo-700 text-2xl">
                    {selectedStudent.full_name?.charAt(0)}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="text-xl font-bold text-slate-900">{selectedStudent.full_name}</h3>
                  <p className="text-slate-500">Matrícula: {selectedStudent.registration_number || 'Não informada'}</p>
                  <StatusBadge status={selectedStudent.enrollment_status} className="mt-2" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-6">
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-medium flex items-center gap-2">
                      <User className="w-4 h-4" />
                      Informações Pessoais
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 text-sm">
                    <p><span className="text-slate-500">Nascimento:</span> {selectedStudent.birth_date ? format(new Date(selectedStudent.birth_date), 'dd/MM/yyyy') : '-'}</p>
                    <p><span className="text-slate-500">CPF:</span> {selectedStudent.cpf || '-'}</p>
                    <p className="flex items-center gap-2">
                      <Mail className="w-4 h-4 text-slate-400" />
                      {selectedStudent.email || '-'}
                    </p>
                    <p className="flex items-center gap-2">
                      <Phone className="w-4 h-4 text-slate-400" />
                      {selectedStudent.phone || '-'}
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-medium flex items-center gap-2">
                      <GraduationCap className="w-4 h-4" />
                      Informações Acadêmicas
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 text-sm">
                    <p><span className="text-slate-500">Série:</span> {selectedStudent.current_grade || '-'}</p>
                    <p><span className="text-slate-500">Turno:</span> {selectedStudent.shift || '-'}</p>
                    <p><span className="text-slate-500">Bolsa:</span> {selectedStudent.scholarship_percentage || 0}%</p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-medium flex items-center gap-2">
                      <Heart className="w-4 h-4" />
                      Responsável
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 text-sm">
                    <p><span className="text-slate-500">Nome:</span> {selectedStudent.guardian_name || '-'}</p>
                    <p><span className="text-slate-500">Parentesco:</span> {selectedStudent.guardian_relationship || '-'}</p>
                    <p className="flex items-center gap-2">
                      <Phone className="w-4 h-4 text-slate-400" />
                      {selectedStudent.guardian_phone || '-'}
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-medium flex items-center gap-2">
                      <MapPin className="w-4 h-4" />
                      Endereço
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="text-sm">
                    {selectedStudent.address ? (
                      <p>
                        {selectedStudent.address.street}, {selectedStudent.address.number}
                        {selectedStudent.address.complement && ` - ${selectedStudent.address.complement}`}
                        <br />
                        {selectedStudent.address.neighborhood}, {selectedStudent.address.city} - {selectedStudent.address.state}
                        <br />
                        CEP: {selectedStudent.address.zip_code}
                      </p>
                    ) : (
                      <p className="text-slate-500">Endereço não informado</p>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}