
import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/lib/AuthContext';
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
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  MessageSquare, Send, Mail, Smartphone, Clock, Users, Eye, Trash2, Loader2 
} from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { cn } from "@/lib/utils";
import { ClassApi, MessageApi, StudentApi } from '@/api/supabaseApi';
import { usePermissions } from '@/components/hooks/usePermissions';

export default function Messages() {
  const { profileType, isStudent } = usePermissions();
  const { user } = useAuth();
  const [showForm, setShowForm] = useState(false);
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [formData, setFormData] = useState({ channels: ['app'] });
  const [activeTab, setActiveTab] = useState('todas');
  
  const queryClient = useQueryClient();
  const canManageMessages = ['professor', 'coordenador', 'secretario', 'administrador'].includes(profileType);
  const canCreateClassMessage = isStudent;
  const canWriteMessages = canManageMessages || canCreateClassMessage;

  const { data: messages = [], isLoading } = useQuery({
    queryKey: ['messages'],
    queryFn: () => MessageApi.list('-created_at'),
  });

  const { data: classes = [] } = useQuery({
    queryKey: ['classes'],
    queryFn: () => ClassApi.list(),
  });

  const { data: studentRecords = [] } = useQuery({
    queryKey: ['student-by-email', user?.email],
    queryFn: () => StudentApi.filter({ email: user?.email }),
    enabled: !!user?.email && isStudent,
  });

  const student = studentRecords[0] || null;

  const createMutation = useMutation({
    mutationFn: (data) => MessageApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['messages'] });
      setShowForm(false);
      setFormData({ channels: ['app'] });
      toast.success('Comunicado criado com sucesso!');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => MessageApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['messages'] });
      toast.success('Comunicado removido com sucesso!');
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!canWriteMessages) return;

    if (isStudent) {
      if (!student?.current_class_id) {
        toast.error('Não foi possível identificar sua turma. Contate a coordenação.');
        return;
      }
      if (formData.recipient_type !== 'turma') {
        toast.error('Alunos só podem enviar mensagens para a turma.');
        return;
      }
      createMutation.mutate({
        ...formData,
        recipient_type: 'turma',
        class_id: student.current_class_id,
        status: 'enviada',
        sent_at: new Date().toISOString(),
      });
      return;
    }

    createMutation.mutate({
      ...formData,
      status: 'enviada',
      sent_at: new Date().toISOString(),
    });
  };

  const handleChannelToggle = (channel) => {
    const channels = formData.channels || [];
    if (channels.includes(channel)) {
      setFormData({ ...formData, channels: channels.filter(c => c !== channel) });
    } else {
      setFormData({ ...formData, channels: [...channels, channel] });
    }
  };

  const visibleMessages = messages.filter(m => {
    if (!isStudent) return true;

    if (m.recipient_type === 'todos') return true;
    if (m.recipient_type === 'turma' && student && student.current_class_id === m.class_id) return true;

    return false;
  });

  const filteredMessages = visibleMessages.filter(m => {
    if (activeTab === 'todas') return true;
    return m.status === activeTab;
  });

  const categoryLabels = {
    aviso: 'Aviso',
    comunicado: 'Comunicado',
    lembrete: 'Lembrete',
    evento: 'Evento',
    academico: 'Acadêmico',
    financeiro: 'Financeiro',
    outro: 'Outro',
  };

  const categoryColors = {
    aviso: 'bg-amber-100 text-amber-700',
    comunicado: 'bg-blue-100 text-blue-700',
    lembrete: 'bg-purple-100 text-purple-700',
    evento: 'bg-emerald-100 text-emerald-700',
    academico: 'bg-indigo-100 text-indigo-700',
    financeiro: 'bg-rose-100 text-rose-700',
    outro: 'bg-slate-100 text-slate-700',
  };

  const priorityColors = {
    baixa: 'bg-slate-100 text-slate-700',
    normal: 'bg-blue-100 text-blue-700',
    alta: 'bg-amber-100 text-amber-700',
    urgente: 'bg-rose-100 text-rose-700',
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
        title="Comunicados"
        subtitle={`${filteredMessages.length} comunicados disponíveis`}
        action={canWriteMessages ? () => {
          setSelectedMessage(null);
          setFormData({ channels: ['app'], recipient_type: canCreateClassMessage ? 'turma' : undefined, class_id: canCreateClassMessage ? student?.current_class_id : undefined });
          setShowForm(true);
        } : undefined}
        actionLabel={canWriteMessages ? (canCreateClassMessage ? "Nova Mensagem de Turma" : "Novo Comunicado") : undefined}
        actionIcon={canWriteMessages ? Send : undefined}
      />

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="todas">Todos</TabsTrigger>
          <TabsTrigger value="enviada">Enviados</TabsTrigger>
          <TabsTrigger value="rascunho">Rascunhos</TabsTrigger>
          <TabsTrigger value="agendada">Agendados</TabsTrigger>
        </TabsList>
      </Tabs>

      <div className="space-y-4">
        {filteredMessages.map((message) => (
          <Card key={message.id} className="hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge variant="secondary" className={categoryColors[message.category]}>
                      {categoryLabels[message.category] || message.category}
                    </Badge>
                    <Badge variant="outline" className={priorityColors[message.priority]}>
                      {message.priority}
                    </Badge>
                    <StatusBadge status={message.status} />
                  </div>
                  <h3 className="font-semibold text-lg text-slate-900 mb-1">{message.subject}</h3>
                  <p className="text-slate-600 line-clamp-2">{message.content}</p>
                  <div className="flex items-center gap-4 mt-3 text-sm text-slate-500">
                    <div className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      <span>
                        {message.sent_at 
                          ? format(new Date(message.sent_at), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })
                          : 'Não enviado'
                        }
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Users className="w-4 h-4" />
                      <span>{message.recipient_type === 'todos' ? 'Todos' : message.recipient_type}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Eye className="w-4 h-4" />
                      <span>{message.read_count || 0} leituras</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 mt-2">
                    {message.channels?.map(channel => (
                      <Badge key={channel} variant="outline" className="text-xs">
                        {channel === 'app' && <Smartphone className="w-3 h-3 mr-1" />}
                        {channel === 'email' && <Mail className="w-3 h-3 mr-1" />}
                        {channel}
                      </Badge>
                    ))}
                  </div>
                </div>
                {canManageMessages && (
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    onClick={() => {
                      if (confirm('Tem certeza que deseja excluir este comunicado?')) {
                        deleteMutation.mutate(message.id);
                      }
                    }}
                  >
                    <Trash2 className="w-4 h-4 text-rose-500" />
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        ))}

        {filteredMessages.length === 0 && (
          <Card>
            <CardContent className="py-12">
              <div className="text-center text-slate-500">
                <MessageSquare className="w-12 h-12 mx-auto mb-4 text-slate-300" />
                <p>Nenhum comunicado encontrado</p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Form Modal */}
      <Dialog open={canWriteMessages && showForm} onOpenChange={setShowForm}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Novo Comunicado</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label>Assunto *</Label>
              <Input
                value={formData.subject || ''}
                onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                required
              />
            </div>
            <div>
              <Label>Mensagem *</Label>
              <Textarea
                value={formData.content || ''}
                onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                rows={5}
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Categoria</Label>
                <Select
                  value={formData.category || ''}
                  onValueChange={(value) => setFormData({ ...formData, category: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(categoryLabels).map(([key, label]) => (
                      <SelectItem key={key} value={key}>{label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Prioridade</Label>
                <Select
                  value={formData.priority || 'normal'}
                  onValueChange={(value) => setFormData({ ...formData, priority: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="baixa">Baixa</SelectItem>
                    <SelectItem value="normal">Normal</SelectItem>
                    <SelectItem value="alta">Alta</SelectItem>
                    <SelectItem value="urgente">Urgente</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {isStudent ? (
                <div>
                  <Label>Destinatários</Label>
                  <div className="rounded-lg border border-slate-200 p-3 text-sm text-slate-700 bg-slate-50">
                    Turma (apenas mensagem de turma permitida)
                  </div>
                  <div className="mt-2 text-xs text-slate-500">
                    {student?.current_class_id
                      ? `Turma identificada: ${classes.find(c => c.id === student.current_class_id)?.name || 'não disponível'}.`
                      : 'Nenhuma turma associada no perfil. Contate a coordenação.'}
                  </div>
                </div>
              ) : (
                <div>
                  <Label>Destinatários</Label>
                  <Select
                    value={formData.recipient_type || ''}
                    onValueChange={(value) => setFormData({ ...formData, recipient_type: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="todos">Todos</SelectItem>
                      <SelectItem value="turma">Turma específica</SelectItem>
                      <SelectItem value="professores">Professores</SelectItem>
                      <SelectItem value="responsaveis">Responsáveis</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}
              {(formData.recipient_type === 'turma' || isStudent) && (
                <div>
                  <Label>Turma</Label>
                  <Select
                    value={formData.class_id || (isStudent ? student?.current_class_id || '' : '')}
                    onValueChange={(value) => setFormData({ ...formData, class_id: value })}
                    disabled={isStudent}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione" />
                    </SelectTrigger>
                    <SelectContent>
                      {classes.map(cls => (
                        <SelectItem key={cls.id} value={cls.id}>{cls.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>
            <div>
              <Label className="mb-3 block">Canais de Envio</Label>
              <div className="flex flex-wrap gap-4">
                <div className="flex items-center gap-2">
                  <Checkbox
                    checked={formData.channels?.includes('app')}
                    onCheckedChange={() => handleChannelToggle('app')}
                  />
                  <Label className="flex items-center gap-1">
                    <Smartphone className="w-4 h-4" />
                    Aplicativo
                  </Label>
                </div>
                <div className="flex items-center gap-2">
                  <Checkbox
                    checked={formData.channels?.includes('email')}
                    onCheckedChange={() => handleChannelToggle('email')}
                  />
                  <Label className="flex items-center gap-1">
                    <Mail className="w-4 h-4" />
                    E-mail
                  </Label>
                </div>
              </div>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
                Cancelar
              </Button>
              <Button type="submit" className="bg-indigo-600 hover:bg-indigo-700" disabled={createMutation.isPending}>
                <Send className="w-4 h-4 mr-2" />
                Enviar Comunicado
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}