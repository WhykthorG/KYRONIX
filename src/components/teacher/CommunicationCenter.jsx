import React, { useState, useEffect } from 'react';
import { useAuth } from '@/lib/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Send, MessageSquare, Users, Mail, Clock } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { toast } from 'sonner';
import { MessageApi, StudentApi } from '@/api/supabaseApi';

export default function CommunicationCenter({ teacherId, classes }) {
  const { user: authUser } = useAuth();
  const [showMessageDialog, setShowMessageDialog] = useState(false);
  const [messages, setMessages] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    recipient_type: 'individual',
    recipient_ids: [],
    class_id: '',
    subject: '',
    content: '',
    priority: 'normal',
    category: 'comunicado'
  });

  useEffect(() => {
    loadMessages();
    loadStudents();
  }, []);

  const loadMessages = async () => {
    try {
      const user = authUser;
      const messagesData = await MessageApi.filter({ 
        sender_id: user.id 
      }, '-sent_at', 50);
      setMessages(messagesData);
    } catch (error) {
      console.error('Erro ao carregar mensagens:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadStudents = async () => {
    try {
      const classIds = classes.map(c => c.id);
      const allStudents = [];
      
      for (const classId of classIds) {
        const classStudents = await StudentApi.filter({ 
          current_class_id: classId,
          enrollment_status: 'ativo'
        });
        allStudents.push(...classStudents.map(s => ({ ...s, classId })));
      }
      
      setStudents(allStudents);
    } catch (error) {
      console.error('Erro ao carregar alunos:', error);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    
    try {
      const user = authUser;
      
      let recipientIds = formData.recipient_ids;
      
      // Se for para turma inteira, buscar todos os alunos da turma
      if (formData.recipient_type === 'turma' && formData.class_id) {
        const classStudents = students.filter(s => s.classId === formData.class_id);
        recipientIds = classStudents.map(s => s.id);
      }
      
      await MessageApi.create({
        sender_id: user.id,
        sender_name: user.full_name || user.email,
        sender_type: 'professor',
        recipient_type: formData.recipient_type,
        recipient_ids: recipientIds,
        class_id: formData.class_id || null,
        subject: formData.subject,
        content: formData.content,
        priority: formData.priority,
        category: formData.category,
        channels: ['app'],
        status: 'enviada',
        sent_at: new Date().toISOString()
      });
      
      toast.success('Mensagem enviada com sucesso!');
      setShowMessageDialog(false);
      setFormData({
        recipient_type: 'individual',
        recipient_ids: [],
        class_id: '',
        subject: '',
        content: '',
        priority: 'normal',
        category: 'comunicado'
      });
      loadMessages();
    } catch (error) {
      toast.error('Erro ao enviar mensagem');
      console.error(error);
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'urgente': return 'bg-red-100 text-red-700';
      case 'alta': return 'bg-orange-100 text-orange-700';
      case 'baixa': return 'bg-gray-100 text-gray-700';
      default: return 'bg-blue-100 text-blue-700';
    }
  };

  const getRecipientDisplay = (message) => {
    if (message.recipient_type === 'turma') {
      const classData = classes.find(c => c.id === message.class_id);
      return classData ? `Turma: ${classData.name}` : 'Turma';
    }
    if (message.recipient_type === 'todos') return 'Todos';
    return `${message.recipient_ids?.length || 0} destinatário(s)`;
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Centro de Comunicação</CardTitle>
            <Button onClick={() => setShowMessageDialog(true)}>
              <Send className="w-4 h-4 mr-2" />
              Nova Mensagem
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-3 gap-4 mb-6">
            <div className="p-4 bg-indigo-50 rounded-lg">
              <div className="flex items-center gap-3">
                <Mail className="w-8 h-8 text-indigo-600" />
                <div>
                  <p className="text-sm text-indigo-600">Mensagens Enviadas</p>
                  <p className="text-2xl font-bold text-indigo-900">{messages.length}</p>
                </div>
              </div>
            </div>
            
            <div className="p-4 bg-green-50 rounded-lg">
              <div className="flex items-center gap-3">
                <Users className="w-8 h-8 text-green-600" />
                <div>
                  <p className="text-sm text-green-600">Alunos Ativos</p>
                  <p className="text-2xl font-bold text-green-900">{students.length}</p>
                </div>
              </div>
            </div>
            
            <div className="p-4 bg-blue-50 rounded-lg">
              <div className="flex items-center gap-3">
                <MessageSquare className="w-8 h-8 text-blue-600" />
                <div>
                  <p className="text-sm text-blue-600">Turmas</p>
                  <p className="text-2xl font-bold text-blue-900">{classes.length}</p>
                </div>
              </div>
            </div>
          </div>

          <Tabs defaultValue="sent">
            <TabsList>
              <TabsTrigger value="sent">Enviadas</TabsTrigger>
              <TabsTrigger value="templates">Modelos Rápidos</TabsTrigger>
            </TabsList>

            <TabsContent value="sent" className="space-y-3 mt-4">
              {messages.map(message => (
                <div key={message.id} className="p-4 border rounded-lg hover:bg-slate-50 transition-colors">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-semibold text-slate-900">{message.subject}</h4>
                        <Badge className={getPriorityColor(message.priority)}>
                          {message.priority}
                        </Badge>
                        <Badge variant="outline">{message.category}</Badge>
                      </div>
                      <p className="text-sm text-slate-600 mb-2">{getRecipientDisplay(message)}</p>
                      <p className="text-sm text-slate-700 line-clamp-2">{message.content}</p>
                    </div>
                    <div className="flex items-center gap-1 text-sm text-slate-500">
                      <Clock className="w-4 h-4" />
                      {message.sent_at && format(new Date(message.sent_at), "dd/MM/yy HH:mm", { locale: ptBR })}
                    </div>
                  </div>
                </div>
              ))}
              
              {messages.length === 0 && (
                <div className="text-center py-12 text-slate-500">
                  <MessageSquare className="w-12 h-12 mx-auto mb-3 text-slate-300" />
                  <p>Nenhuma mensagem enviada ainda</p>
                </div>
              )}
            </TabsContent>

            <TabsContent value="templates" className="mt-4">
              <div className="grid md:grid-cols-2 gap-4">
                <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => {
                  setFormData({
                    ...formData,
                    subject: 'Lembrete de Entrega de Atividade',
                    content: 'Prezados alunos,\n\nLembro que a atividade [nome da atividade] deve ser entregue até [data].\n\nAtenciosamente,',
                    category: 'lembrete'
                  });
                  setShowMessageDialog(true);
                }}>
                  <CardContent className="p-6">
                    <h3 className="font-semibold mb-2">Lembrete de Atividade</h3>
                    <p className="text-sm text-slate-600">Lembrar alunos sobre entrega de trabalhos</p>
                  </CardContent>
                </Card>

                <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => {
                  setFormData({
                    ...formData,
                    subject: 'Aviso aos Responsáveis',
                    content: 'Prezados responsáveis,\n\n[Escreva seu comunicado aqui]\n\nAtenciosamente,',
                    category: 'comunicado',
                    recipient_type: 'turma'
                  });
                  setShowMessageDialog(true);
                }}>
                  <CardContent className="p-6">
                    <h3 className="font-semibold mb-2">Comunicado aos Pais</h3>
                    <p className="text-sm text-slate-600">Enviar avisos importantes aos responsáveis</p>
                  </CardContent>
                </Card>

                <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => {
                  setFormData({
                    ...formData,
                    subject: 'Parabenização por Desempenho',
                    content: 'Olá [nome do aluno],\n\nParabéns pelo excelente desempenho! Continue assim!\n\nAtenciosamente,',
                    category: 'elogio',
                    priority: 'baixa'
                  });
                  setShowMessageDialog(true);
                }}>
                  <CardContent className="p-6">
                    <h3 className="font-semibold mb-2">Parabenizar Aluno</h3>
                    <p className="text-sm text-slate-600">Reconhecer bom desempenho</p>
                  </CardContent>
                </Card>

                <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => {
                  setFormData({
                    ...formData,
                    subject: 'Convocação para Reunião',
                    content: 'Prezados responsáveis,\n\nConvoco para uma reunião sobre o desempenho do(a) aluno(a).\n\nData: [data]\nHorário: [horário]\n\nAtenciosamente,',
                    category: 'academico',
                    priority: 'alta'
                  });
                  setShowMessageDialog(true);
                }}>
                  <CardContent className="p-6">
                    <h3 className="font-semibold mb-2">Convocação de Reunião</h3>
                    <p className="text-sm text-slate-600">Agendar reunião com responsáveis</p>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      <Dialog open={showMessageDialog} onOpenChange={setShowMessageDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Nova Mensagem</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSendMessage} className="space-y-4">
            <div>
              <Label>Destinatários</Label>
              <Select 
                value={formData.recipient_type} 
                onValueChange={(value) => setFormData({...formData, recipient_type: value, recipient_ids: [], class_id: ''})}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="individual">Alunos Específicos</SelectItem>
                  <SelectItem value="turma">Turma Inteira</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {formData.recipient_type === 'turma' && (
              <div>
                <Label>Selecione a Turma</Label>
                <Select value={formData.class_id} onValueChange={(value) => setFormData({...formData, class_id: value})}>
                  <SelectTrigger>
                    <SelectValue placeholder="Escolha uma turma" />
                  </SelectTrigger>
                  <SelectContent>
                    {classes.map(c => (
                      <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <Label>Prioridade</Label>
                <Select value={formData.priority} onValueChange={(value) => setFormData({...formData, priority: value})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="baixa">Baixa</SelectItem>
                    <SelectItem value="normal">Normal</SelectItem>
                    <SelectItem value="alta">Alta</SelectItem>
                    <SelectItem value="urgente">Urgente</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Categoria</Label>
                <Select value={formData.category} onValueChange={(value) => setFormData({...formData, category: value})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="aviso">Aviso</SelectItem>
                    <SelectItem value="comunicado">Comunicado</SelectItem>
                    <SelectItem value="lembrete">Lembrete</SelectItem>
                    <SelectItem value="academico">Acadêmico</SelectItem>
                    <SelectItem value="evento">Evento</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label>Assunto *</Label>
              <Input 
                value={formData.subject}
                onChange={(e) => setFormData({...formData, subject: e.target.value})}
                required
                placeholder="Digite o assunto da mensagem"
              />
            </div>

            <div>
              <Label>Mensagem *</Label>
              <Textarea 
                value={formData.content}
                onChange={(e) => setFormData({...formData, content: e.target.value})}
                rows={8}
                required
                placeholder="Digite sua mensagem..."
              />
            </div>

            <div className="flex justify-end gap-3">
              <Button type="button" variant="outline" onClick={() => setShowMessageDialog(false)}>
                Cancelar
              </Button>
              <Button type="submit">
                <Send className="w-4 h-4 mr-2" />
                Enviar Mensagem
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}