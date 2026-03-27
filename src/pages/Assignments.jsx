import React, { useRef, useState } from 'react';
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
import { Textarea } from "@/components/ui/textarea";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FileText, Calendar, Clock, Users, Edit, Trash2, Eye, Upload, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { format, isPast } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { cn } from "@/lib/utils";
import { AssignmentApi, ClassApi, SubjectApi, SubmissionApi } from '@/api/supabaseApi';
import { usePermissions } from '@/components/hooks/usePermissions';
import { useAuth } from '@/lib/AuthContext';
import { StudentApi } from '@/api/supabaseApi';
import { supabase } from '@/lib/supabase';

const SUBMISSION_ALLOWED_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
];
const SUBMISSION_MAX_SIZE = 10 * 1024 * 1024;
const BUCKET = import.meta.env.VITE_STORAGE_BUCKET ?? 'project-wg-files';

export default function Assignments() {
  const { profileType } = usePermissions();
  const { user: authUser } = useAuth();
  const [showForm, setShowForm] = useState(false);
  const [selectedAssignment, setSelectedAssignment] = useState(null);
  const [formData, setFormData] = useState({});
  const [showSubmissionForm, setShowSubmissionForm] = useState(false);
  const [selectedAssignmentForSubmission, setSelectedAssignmentForSubmission] = useState(null);
  const [submissionFormData, setSubmissionFormData] = useState({ content: '', file_urls: [] });
  const [uploadingFile, setUploadingFile] = useState(false);
  const [activeTab, setActiveTab] = useState('todas');
  const fileRef = useRef(null);

  const canManageAssignments = ['professor', 'coordenador', 'administrador'].includes(profileType);
  const isStudent = profileType === 'aluno';
  const queryClient = useQueryClient();

  const { data: assignments = [], isLoading } = useQuery({
    queryKey: ['assignments'],
    queryFn: () => AssignmentApi.list('-created_at'),
  });

  const { data: classes = [] } = useQuery({
    queryKey: ['classes'],
    queryFn: () => ClassApi.list(),
  });

  const { data: subjects = [] } = useQuery({
    queryKey: ['subjects'],
    queryFn: () => SubjectApi.list(),
  });

  const { data: submissions = [] } = useQuery({
    queryKey: ['submissions'],
    queryFn: () => SubmissionApi.list(),
  });

  const { data: myStudentRecord } = useQuery({
    queryKey: ['my-student', authUser?.email],
    queryFn: () => StudentApi.filter({ email: authUser.email }),
    enabled: isStudent && !!authUser?.email,
    select: (data) => data[0],
  });

  const createMutation = useMutation({
    mutationFn: (data) => AssignmentApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['assignments'] });
      setShowForm(false);
      setFormData({});
      toast.success('Atividade criada com sucesso!');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => AssignmentApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['assignments'] });
      setShowForm(false);
      setFormData({});
      setSelectedAssignment(null);
      toast.success('Atividade atualizada com sucesso!');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => AssignmentApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['assignments'] });
      toast.success('Atividade removida com sucesso!');
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!canManageAssignments) return;
    if (selectedAssignment) {
      updateMutation.mutate({ id: selectedAssignment.id, data: formData });
    } else {
      createMutation.mutate({ ...formData, status: 'rascunho' });
    }
  };

  const handleEdit = (assignment) => {
    if (!canManageAssignments) return;
    setSelectedAssignment(assignment);
    setFormData(assignment);
    setShowForm(true);
  };

  const handlePublish = (assignment) => {
    if (!canManageAssignments) return;
    updateMutation.mutate({ 
      id: assignment.id, 
      data: { ...assignment, status: 'publicada', published_at: new Date().toISOString() } 
    });
  };

  const myStudentId = myStudentRecord?.id;
  const getMySubmission = (assignmentId) => submissions.find(
    (s) => s.assignment_id === assignmentId && s.student_id === myStudentId
  );

  const openSubmissionForm = (assignment) => {
    const existing = getMySubmission(assignment.id);
    setSelectedAssignmentForSubmission(assignment);
    setSubmissionFormData({
      content: existing?.content || '',
      file_urls: existing?.file_urls || [],
    });
    setShowSubmissionForm(true);
  };

  const handleUploadSubmissionFile = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!SUBMISSION_ALLOWED_TYPES.includes(file.type)) {
      toast.error('Formato inválido. Envie apenas PDF, DOC ou DOCX.');
      event.target.value = '';
      return;
    }

    if (file.size > SUBMISSION_MAX_SIZE) {
      toast.error('Arquivo muito grande. Máximo de 10 MB.');
      event.target.value = '';
      return;
    }

    setUploadingFile(true);
    try {
      const ext = file.name.split('.').pop();
      const path = `submissions/${Date.now()}_${Math.random().toString(36).slice(2)}.${ext}`;
      const { error: upErr } = await supabase.storage
        .from(BUCKET)
        .upload(path, file, { cacheControl: '3600', upsert: false });
      if (upErr) throw upErr;
      const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);
      setSubmissionFormData((prev) => ({
        ...prev,
        file_urls: [...(prev.file_urls || []), data.publicUrl],
      }));
      toast.success('Arquivo anexado.');
    } catch (err) {
      toast.error(`Falha no upload: ${err.message}`);
    } finally {
      setUploadingFile(false);
      event.target.value = '';
    }
  };

  const removeSubmissionFile = (url) => {
    setSubmissionFormData((prev) => ({
      ...prev,
      file_urls: (prev.file_urls || []).filter((u) => u !== url),
    }));
  };

  const submitMutation = useMutation({
    mutationFn: async ({ assignment, payload }) => {
      const existing = getMySubmission(assignment.id);
      if (existing) return SubmissionApi.update(existing.id, payload);
      return SubmissionApi.create(payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['submissions'] });
      setShowSubmissionForm(false);
      setSelectedAssignmentForSubmission(null);
      setSubmissionFormData({ content: '', file_urls: [] });
      toast.success('Resposta enviada com sucesso!');
    },
  });

  const handleSubmitResponse = (e) => {
    e.preventDefault();
    if (!isStudent || !myStudentId || !selectedAssignmentForSubmission) return;

    submitMutation.mutate({
      assignment: selectedAssignmentForSubmission,
      payload: {
        assignment_id: selectedAssignmentForSubmission.id,
        student_id: myStudentId,
        content: submissionFormData.content || '',
        file_urls: submissionFormData.file_urls || [],
        submitted_at: new Date().toISOString(),
        status: 'enviado',
      },
    });
  };

  const getClassName = (id) => classes.find(c => c.id === id)?.name || '-';
  const getSubjectName = (id) => subjects.find(s => s.id === id)?.name || '-';
  const getSubmissionCount = (assignmentId) => submissions.filter(s => s.assignment_id === assignmentId).length;

  const baseAssignments = isStudent
    ? assignments.filter((a) => a.status === 'publicada')
    : assignments;

  const filteredAssignments = baseAssignments.filter(a => {
    if (activeTab === 'todas') return true;
    if (activeTab === 'publicadas') return a.status === 'publicada';
    if (activeTab === 'rascunhos') return a.status === 'rascunho';
    if (activeTab === 'encerradas') return a.status === 'encerrada';
    return true;
  });

  const typeLabels = {
    trabalho: 'Trabalho',
    exercicio: 'Exercício',
    projeto: 'Projeto',
    pesquisa: 'Pesquisa',
    redacao: 'Redação',
    apresentacao: 'Apresentação',
    outro: 'Outro',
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
        title="Atividades"
        subtitle={`${baseAssignments.length} atividades`}
        action={canManageAssignments ? () => { setSelectedAssignment(null); setFormData({}); setShowForm(true); } : undefined}
        actionLabel={canManageAssignments ? "Nova Atividade" : undefined}
      />

      {!isStudent && (
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList>
            <TabsTrigger value="todas">Todas</TabsTrigger>
            <TabsTrigger value="publicadas">Publicadas</TabsTrigger>
            <TabsTrigger value="rascunhos">Rascunhos</TabsTrigger>
            <TabsTrigger value="encerradas">Encerradas</TabsTrigger>
          </TabsList>
        </Tabs>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredAssignments.map((assignment) => {
          const isOverdue = isPast(new Date(assignment.due_date));
          const submissionCount = getSubmissionCount(assignment.id);
          
          return (
            <Card key={assignment.id} className="hover:shadow-lg transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <FileText className="w-5 h-5 text-indigo-500" />
                    <Badge variant="secondary">
                      {typeLabels[assignment.type] || assignment.type}
                    </Badge>
                  </div>
                  <StatusBadge status={assignment.status} />
                </div>
                <CardTitle className="text-lg mt-2">{assignment.title}</CardTitle>
                <p className="text-sm text-slate-500 line-clamp-2">
                  {assignment.description || 'Sem descrição'}
                </p>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-4 text-sm text-slate-600">
                  <span>{getClassName(assignment.class_id)}</span>
                  <span>•</span>
                  <span>{getSubjectName(assignment.subject_id)}</span>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <div className={cn(
                    "flex items-center gap-1",
                    isOverdue && assignment.status === 'publicada' ? "text-rose-500" : "text-slate-500"
                  )}>
                    <Calendar className="w-4 h-4" />
                    <span>
                      {assignment.due_date 
                        ? format(new Date(assignment.due_date), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })
                        : '-'
                      }
                    </span>
                  </div>
                  <div className="flex items-center gap-1 text-slate-500">
                    <Users className="w-4 h-4" />
                    <span>{submissionCount} entregas</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-2 border-t">
                  {canManageAssignments && assignment.status === 'rascunho' && (
                    <Button 
                      size="sm" 
                      onClick={() => handlePublish(assignment)}
                      className="bg-emerald-600 hover:bg-emerald-700"
                    >
                      Publicar
                    </Button>
                  )}
                  {canManageAssignments && (
                    <>
                      <Button variant="ghost" size="icon" onClick={() => handleEdit(assignment)}>
                        <Edit className="w-4 h-4 text-slate-500" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        onClick={() => {
                          if (confirm('Tem certeza que deseja excluir esta atividade?')) {
                            deleteMutation.mutate(assignment.id);
                          }
                        }}
                      >
                        <Trash2 className="w-4 h-4 text-rose-500" />
                      </Button>
                    </>
                  )}
                  {isStudent && (
                    <Button
                      size="sm"
                      className="bg-indigo-600 hover:bg-indigo-700"
                      onClick={() => openSubmissionForm(assignment)}
                      disabled={!myStudentId}
                    >
                      Responder
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}

        {filteredAssignments.length === 0 && (
          <div className="col-span-full flex items-center justify-center h-48 text-slate-500">
            Nenhuma atividade encontrada
          </div>
        )}
      </div>

      {/* Form Modal */}
      <Dialog open={canManageAssignments && showForm} onOpenChange={setShowForm}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {selectedAssignment ? 'Editar Atividade' : 'Nova Atividade'}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label>Título *</Label>
              <Input
                value={formData.title || ''}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
              />
            </div>
            <div>
              <Label>Descrição</Label>
              <Textarea
                value={formData.description || ''}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={3}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Turma *</Label>
                <Select
                  value={formData.class_id || ''}
                  onValueChange={(value) => setFormData({ ...formData, class_id: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione" />
                  </SelectTrigger>
                  <SelectContent>
                    {classes.map(cls => (
                      <SelectItem key={cls.id} value={cls.id}>
                        {cls.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Disciplina *</Label>
                <Select
                  value={formData.subject_id || ''}
                  onValueChange={(value) => setFormData({ ...formData, subject_id: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione" />
                  </SelectTrigger>
                  <SelectContent>
                    {subjects.map(subject => (
                      <SelectItem key={subject.id} value={subject.id}>
                        {subject.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Tipo</Label>
                <Select
                  value={formData.type || ''}
                  onValueChange={(value) => setFormData({ ...formData, type: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="trabalho">Trabalho</SelectItem>
                    <SelectItem value="exercicio">Exercício</SelectItem>
                    <SelectItem value="projeto">Projeto</SelectItem>
                    <SelectItem value="pesquisa">Pesquisa</SelectItem>
                    <SelectItem value="redacao">Redação</SelectItem>
                    <SelectItem value="apresentacao">Apresentação</SelectItem>
                    <SelectItem value="outro">Outro</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Bimestre</Label>
                <Select
                  value={formData.bimester?.toString() || ''}
                  onValueChange={(value) => setFormData({ ...formData, bimester: Number(value) })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">1º Bimestre</SelectItem>
                    <SelectItem value="2">2º Bimestre</SelectItem>
                    <SelectItem value="3">3º Bimestre</SelectItem>
                    <SelectItem value="4">4º Bimestre</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Data de Entrega *</Label>
                <Input
                  type="datetime-local"
                  value={formData.due_date || ''}
                  onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label>Nota Máxima</Label>
                <Input
                  type="number"
                  value={formData.max_score || 10}
                  onChange={(e) => setFormData({ ...formData, max_score: Number(e.target.value) })}
                />
              </div>
            </div>
            <div>
              <Label>Instruções</Label>
              <Textarea
                value={formData.instructions || ''}
                onChange={(e) => setFormData({ ...formData, instructions: e.target.value })}
                rows={4}
                placeholder="Instruções detalhadas para a atividade..."
              />
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Switch
                  checked={formData.allow_late_submission || false}
                  onCheckedChange={(checked) => setFormData({ ...formData, allow_late_submission: checked })}
                />
                <Label>Permitir entrega atrasada</Label>
              </div>
              <div className="flex items-center gap-2">
                <Switch
                  checked={formData.is_group_work || false}
                  onCheckedChange={(checked) => setFormData({ ...formData, is_group_work: checked })}
                />
                <Label>Trabalho em grupo</Label>
              </div>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
                Cancelar
              </Button>
              <Button type="submit" className="bg-indigo-600 hover:bg-indigo-700" disabled={createMutation.isPending}>
                {selectedAssignment ? 'Salvar Alterações' : 'Criar Atividade'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={isStudent && showSubmissionForm} onOpenChange={setShowSubmissionForm}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Responder Atividade</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmitResponse} className="space-y-4">
            <div>
              <Label>Resposta</Label>
              <Textarea
                value={submissionFormData.content || ''}
                onChange={(e) => setSubmissionFormData((prev) => ({ ...prev, content: e.target.value }))}
                rows={5}
                placeholder="Digite sua resposta..."
              />
            </div>

            <div className="space-y-2">
              <Label>Anexos (PDF, DOC, DOCX)</Label>
              <input
                ref={fileRef}
                type="file"
                accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                className="hidden"
                onChange={handleUploadSubmissionFile}
              />
              <Button type="button" variant="outline" onClick={() => fileRef.current?.click()} disabled={uploadingFile}>
                <Upload className="w-4 h-4 mr-2" />
                {uploadingFile ? 'Enviando...' : 'Anexar arquivo'}
              </Button>

              {(submissionFormData.file_urls || []).length > 0 && (
                <div className="space-y-2">
                  {submissionFormData.file_urls.map((url) => (
                    <div key={url} className="flex items-center justify-between rounded-lg border p-2 text-sm">
                      <a href={url} target="_blank" rel="noreferrer" className="truncate text-indigo-600 hover:underline">
                        {url.split('/').pop()}
                      </a>
                      <Button type="button" variant="ghost" size="sm" onClick={() => removeSubmissionFile(url)}>
                        Remover
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowSubmissionForm(false)}>
                Cancelar
              </Button>
              <Button type="submit" className="bg-indigo-600 hover:bg-indigo-700" disabled={submitMutation.isPending || !myStudentId}>
                {submitMutation.isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                Enviar Resposta
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}