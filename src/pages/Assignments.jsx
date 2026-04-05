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
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Calendar, Edit, FileText, Loader2, Search, Trash2, Upload, Users } from 'lucide-react';
import { toast } from 'sonner';
import { format, isPast } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { cn } from "@/lib/utils";
import { AssignmentApi, ClassApi, SubjectApi, SubmissionApi } from '@/api/supabaseApi';
import { usePermissions } from '@/components/hooks/usePermissions';
import { useAuth } from '@/lib/AuthContext';
import { StudentApi } from '@/api/supabaseApi';
import {
  ASSIGNMENT_STATUSES,
  buildPublishedAssignmentUpdate,
  isAssignmentPublished,
} from '@/lib/contracts/assignments';
import { canManageAssignments as canManageAssignmentsByPermission } from '@/lib/contracts/access';
import {
  createStorageFileReference,
  deleteStorageFile,
  deleteStorageFiles,
  diffRemovedStorageFileReferences,
  getStoredFileName,
  getStorageFileKey,
  normalizeStorageFileReferences,
  resolveStorageFileUrl,
  uploadStorageFile,
} from '@/lib/storageFiles';
import { useGlobalSearchNavigation } from '@/hooks/useGlobalSearchNavigation';

const SUBMISSION_ALLOWED_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
];
const SUBMISSION_MAX_SIZE = 10 * 1024 * 1024;
const BUCKET = import.meta.env.VITE_STORAGE_BUCKET ?? 'project-wg-files';

export default function Assignments({ globalSearch }) {
  const { profileType } = usePermissions();
  const { user: authUser } = useAuth();
  const [showForm, setShowForm] = useState(false);
  const [selectedAssignment, setSelectedAssignment] = useState(null);
  const [formData, setFormData] = useState({});
  const [showSubmissionForm, setShowSubmissionForm] = useState(false);
  const [selectedAssignmentForSubmission, setSelectedAssignmentForSubmission] = useState(null);
  const [submissionFormData, setSubmissionFormData] = useState({ content: '', file_urls: [] });
  const [openingSubmissionFileKey, setOpeningSubmissionFileKey] = useState(null);
  const [uploadingFile, setUploadingFile] = useState(false);
  const [activeTab, setActiveTab] = useState('todas');
  const [search, setSearch] = useState('');
  const [highlightedAssignmentId, setHighlightedAssignmentId] = useState(null);
  const fileRef = useRef(null);
  const initialSubmissionFilesRef = useRef([]);

  const canManageAssignments = canManageAssignmentsByPermission(profileType);
  const isStudent = profileType === 'aluno';
  const queryClient = useQueryClient();

  const { data: assignments = [], isLoading } = useQuery({
    queryKey: ['assignments', isStudent],
    queryFn: () => (
      isStudent
        ? AssignmentApi.filter({ status: ASSIGNMENT_STATUSES.PUBLISHED }, '-created_at', 100)
        : AssignmentApi.list('-created_at')
    ),
  });

  const { data: classes = [] } = useQuery({
    queryKey: ['classes'],
    queryFn: () => ClassApi.list(),
  });

  const { data: subjects = [] } = useQuery({
    queryKey: ['subjects'],
    queryFn: () => SubjectApi.list(),
  });

  const { data: myStudentRecord } = useQuery({
    queryKey: ['my-student', authUser?.email],
    queryFn: () => StudentApi.filter({ email: authUser.email }),
    enabled: isStudent && !!authUser?.email,
    select: (data) => data[0],
  });

  const { data: submissions = [] } = useQuery({
    queryKey: ['submissions', isStudent, myStudentRecord?.id],
    enabled: !isStudent || !!myStudentRecord?.id,
    queryFn: () => (
      isStudent
        ? SubmissionApi.filter({ student_id: myStudentRecord.id }, '-submitted_at', 100)
        : SubmissionApi.list()
    ),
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
      createMutation.mutate({ ...formData, status: ASSIGNMENT_STATUSES.DRAFT });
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
      data: buildPublishedAssignmentUpdate(assignment),
    });
  };

  const myStudentId = myStudentRecord?.id;
  const getMySubmission = (assignmentId) => submissions.find(
    (s) => s.assignment_id === assignmentId && s.student_id === myStudentId
  );

  const openSubmissionForm = (assignment) => {
    const existing = getMySubmission(assignment.id);
    const normalizedFiles = normalizeStorageFileReferences(existing?.file_urls);

    initialSubmissionFilesRef.current = normalizedFiles;
    setSelectedAssignmentForSubmission(assignment);
    setSubmissionFormData({
      content: existing?.content || '',
      file_urls: normalizedFiles,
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
      const folder = authUser?.id ? `submissions/${authUser.id}` : 'submissions';
      const path = await uploadStorageFile({ file, folder, bucket: BUCKET });
      setSubmissionFormData((prev) => ({
        ...prev,
        file_urls: [
          ...(prev.file_urls || []),
          createStorageFileReference({
            path,
            fileName: file.name,
            bucket: BUCKET,
          }),
        ],
      }));
      toast.success('Arquivo anexado.');
    } catch (err) {
      toast.error(`Falha no upload: ${err.message}`);
    } finally {
      setUploadingFile(false);
      event.target.value = '';
    }
  };

  const removeSubmissionFile = async (fileRefToRemove) => {
    const fileKey = getStorageFileKey(fileRefToRemove);
    const isPersistedFile = initialSubmissionFilesRef.current.some(
      (fileRef) => getStorageFileKey(fileRef) === fileKey
    );

    if (!isPersistedFile) {
      try {
        await deleteStorageFile(fileRefToRemove, { bucket: BUCKET });
      } catch (error) {
        toast.error(`Falha ao remover ${getStoredFileName(fileRefToRemove)}: ${error.message}`);
        return;
      }
    }

    setSubmissionFormData((prev) => ({
      ...prev,
      file_urls: (prev.file_urls || []).filter((fileRef) => getStorageFileKey(fileRef) !== fileKey),
    }));
  };

  const openSubmissionFile = async (fileRef) => {
    const fileKey = getStorageFileKey(fileRef);
    if (!fileKey || openingSubmissionFileKey === fileKey) {
      return;
    }

    setOpeningSubmissionFileKey(fileKey);

    try {
      const url = await resolveStorageFileUrl(fileRef, { bucket: BUCKET });
      if (typeof window !== 'undefined' && url) {
        window.open(url, '_blank', 'noopener,noreferrer');
      }
    } catch (error) {
      toast.error(error?.message || 'Nao foi possivel abrir o anexo agora.');
    } finally {
      setOpeningSubmissionFileKey(null);
    }
  };

  const closeSubmissionForm = async () => {
    const transientFiles = diffRemovedStorageFileReferences(
      submissionFormData.file_urls || [],
      initialSubmissionFilesRef.current,
      BUCKET
    );

    if (transientFiles.length > 0) {
      try {
        await deleteStorageFiles(transientFiles, { bucket: BUCKET });
      } catch (error) {
        toast.error(`Falha ao descartar anexos temporários: ${error.message}`);
        return;
      }
    }

    initialSubmissionFilesRef.current = [];
    setOpeningSubmissionFileKey(null);
    setShowSubmissionForm(false);
    setSelectedAssignmentForSubmission(null);
    setSubmissionFormData({ content: '', file_urls: [] });
  };

  const submitMutation = useMutation({
    mutationFn: async ({ assignment, payload }) => {
      const existing = getMySubmission(assignment.id);
      if (existing) return SubmissionApi.update(existing.id, payload);
      return SubmissionApi.create(payload);
    },
    onSuccess: async (_data, variables) => {
      if (variables?.removedPersistedFiles?.length > 0) {
        try {
          await deleteStorageFiles(variables.removedPersistedFiles, { bucket: BUCKET });
        } catch (error) {
          toast.error(`A resposta foi salva, mas houve falha ao limpar anexos antigos: ${error.message}`);
        }
      }

      initialSubmissionFilesRef.current = [];
      setOpeningSubmissionFileKey(null);
      queryClient.invalidateQueries({ queryKey: ['submissions'] });
      setShowSubmissionForm(false);
      setSelectedAssignmentForSubmission(null);
      setSubmissionFormData({ content: '', file_urls: [] });
      toast.success('Resposta enviada com sucesso!');
    },
    onError: (error) => {
      toast.error(error?.message || 'Não foi possível enviar a resposta.');
    },
  });

  const handleSubmitResponse = (e) => {
    e.preventDefault();
    if (!isStudent || !myStudentId || !selectedAssignmentForSubmission) return;

    const normalizedFileRefs = normalizeStorageFileReferences(submissionFormData.file_urls);

    submitMutation.mutate({
      assignment: selectedAssignmentForSubmission,
      payload: {
        assignment_id: selectedAssignmentForSubmission.id,
        student_id: myStudentId,
        content: submissionFormData.content || '',
        file_urls: normalizedFileRefs,
        submitted_at: new Date().toISOString(),
        status: 'enviado',
      },
      removedPersistedFiles: diffRemovedStorageFileReferences(
        initialSubmissionFilesRef.current,
        normalizedFileRefs,
        BUCKET
      ),
    });
  };

  const getClassName = (id) => classes.find(c => c.id === id)?.name || '-';
  const getSubjectName = (id) => subjects.find(s => s.id === id)?.name || '-';
  const getSubmissionCount = (assignmentId) => submissions.filter(s => s.assignment_id === assignmentId).length;

  const baseAssignments = isStudent
    ? assignments.filter((assignment) => isAssignmentPublished(assignment))
    : assignments;

  const filteredAssignments = baseAssignments.filter(a => {
    if (activeTab === 'todas') return true;
    if (activeTab === 'publicadas') return isAssignmentPublished(a);
    if (activeTab === 'rascunhos') return a.status === ASSIGNMENT_STATUSES.DRAFT;
    if (activeTab === 'encerradas') return a.status === ASSIGNMENT_STATUSES.CLOSED;
    return true;
  }).filter((assignment) => {
    const normalizedSearch = search.trim().toLowerCase();
    if (!normalizedSearch) return true;

    return [
      assignment.title,
      assignment.description,
      assignment.instructions,
      assignment.type,
      assignment.status,
      getClassName(assignment.class_id),
      getSubjectName(assignment.subject_id),
    ].some((value) => String(value ?? '').toLowerCase().includes(normalizedSearch));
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

  useGlobalSearchNavigation({
    entityKey: 'assignments',
    globalSearch,
    isReady: !isLoading,
    onNavigate: ({ query, recordId }) => {
      setActiveTab('todas');
      setShowForm(false);
      setShowSubmissionForm(false);
      setSelectedAssignment(null);
      setSelectedAssignmentForSubmission(null);
      setSearch(query || '');
      setHighlightedAssignmentId(recordId || null);
    },
  });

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

      <div className="app-search-field max-w-xl">
        <Search className="w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Buscar por atividade, turma, disciplina ou status..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="h-auto border-0 bg-transparent px-0 py-0 shadow-none focus-visible:ring-0"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredAssignments.map((assignment) => {
          const isOverdue = isPast(new Date(assignment.due_date));
          const submissionCount = getSubmissionCount(assignment.id);
          
          return (
            <Card
              key={assignment.id}
              className={cn(
                "hover:shadow-lg transition-shadow",
                highlightedAssignmentId === assignment.id && "ring-2 ring-indigo-300 ring-offset-2"
              )}
            >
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
                    isOverdue && isAssignmentPublished(assignment) ? "text-rose-500" : "text-slate-500"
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
                  {canManageAssignments && assignment.status === ASSIGNMENT_STATUSES.DRAFT && (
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

      <Dialog open={isStudent && showSubmissionForm} onOpenChange={(open) => {
        if (!open && !submitMutation.isPending) {
          void closeSubmissionForm();
        }
      }}>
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
                  {submissionFormData.file_urls.map((fileRef) => {
                    const fileKey = getStorageFileKey(fileRef);
                    const isOpeningFile = openingSubmissionFileKey === fileKey;

                    return (
                      <div key={fileKey} className="flex items-center justify-between rounded-lg border p-2 text-sm">
                        <button
                          type="button"
                          className="truncate text-left text-indigo-600 hover:underline disabled:cursor-wait disabled:no-underline"
                          onClick={() => void openSubmissionFile(fileRef)}
                          disabled={isOpeningFile}
                        >
                          {isOpeningFile ? 'Abrindo anexo...' : getStoredFileName(fileRef)}
                        </button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => void removeSubmissionFile(fileRef)}
                        >
                          Remover
                        </Button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => void closeSubmissionForm()} disabled={submitMutation.isPending}>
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
