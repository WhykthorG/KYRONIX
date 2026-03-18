import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import PageHeader from '@/components/common/PageHeader';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  School, Bell, Shield, Palette, Globe, Save, Loader2 
} from 'lucide-react';
import { toast } from 'sonner';

export default function SettingsPage() {
  const [settings, setSettings] = useState({
    schoolName: 'Project WG Escola',
    schoolEmail: 'contato@projectwg.com.br',
    schoolPhone: '(11) 99999-9999',
    schoolAddress: 'Rua da Educação, 123 - Centro',
    notifyNewEnrollment: true,
    notifyPaymentDue: true,
    notifyGradePosted: true,
    notifyAttendanceIssue: true,
    allowStudentPhotoUpload: true,
    requireGuardianApproval: false,
    primaryColor: '#6366f1',
    language: 'pt-BR',
    timezone: 'America/Sao_Paulo',
  });

  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    // Simulate saving
    await new Promise(resolve => setTimeout(resolve, 1000));
    toast.success('Configurações salvas com sucesso!');
    setSaving(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Configurações"
        subtitle="Gerencie as configurações do sistema"
      />

      <Tabs defaultValue="geral" className="space-y-6">
        <TabsList>
          <TabsTrigger value="geral" className="flex items-center gap-2">
            <School className="w-4 h-4" />
            Geral
          </TabsTrigger>
          <TabsTrigger value="notificacoes" className="flex items-center gap-2">
            <Bell className="w-4 h-4" />
            Notificações
          </TabsTrigger>
          <TabsTrigger value="seguranca" className="flex items-center gap-2">
            <Shield className="w-4 h-4" />
            Segurança
          </TabsTrigger>
          <TabsTrigger value="aparencia" className="flex items-center gap-2">
            <Palette className="w-4 h-4" />
            Aparência
          </TabsTrigger>
        </TabsList>

        {/* General Settings */}
        <TabsContent value="geral">
          <Card>
            <CardHeader>
              <CardTitle>Informações da Escola</CardTitle>
              <CardDescription>
                Configure as informações básicas da instituição
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label>Nome da Escola</Label>
                  <Input
                    value={settings.schoolName}
                    onChange={(e) => setSettings({ ...settings, schoolName: e.target.value })}
                  />
                </div>
                <div>
                  <Label>E-mail</Label>
                  <Input
                    type="email"
                    value={settings.schoolEmail}
                    onChange={(e) => setSettings({ ...settings, schoolEmail: e.target.value })}
                  />
                </div>
                <div>
                  <Label>Telefone</Label>
                  <Input
                    value={settings.schoolPhone}
                    onChange={(e) => setSettings({ ...settings, schoolPhone: e.target.value })}
                  />
                </div>
                <div>
                  <Label>Endereço</Label>
                  <Input
                    value={settings.schoolAddress}
                    onChange={(e) => setSettings({ ...settings, schoolAddress: e.target.value })}
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label>Idioma</Label>
                  <Input value={settings.language} disabled />
                </div>
                <div>
                  <Label>Fuso Horário</Label>
                  <Input value={settings.timezone} disabled />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Notification Settings */}
        <TabsContent value="notificacoes">
          <Card>
            <CardHeader>
              <CardTitle>Configurações de Notificações</CardTitle>
              <CardDescription>
                Defina quais notificações devem ser enviadas
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Nova Matrícula</p>
                  <p className="text-sm text-slate-500">Notificar quando uma nova matrícula for realizada</p>
                </div>
                <Switch
                  checked={settings.notifyNewEnrollment}
                  onCheckedChange={(checked) => setSettings({ ...settings, notifyNewEnrollment: checked })}
                />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Vencimento de Pagamento</p>
                  <p className="text-sm text-slate-500">Notificar responsáveis sobre vencimentos próximos</p>
                </div>
                <Switch
                  checked={settings.notifyPaymentDue}
                  onCheckedChange={(checked) => setSettings({ ...settings, notifyPaymentDue: checked })}
                />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Notas Lançadas</p>
                  <p className="text-sm text-slate-500">Notificar quando novas notas forem lançadas</p>
                </div>
                <Switch
                  checked={settings.notifyGradePosted}
                  onCheckedChange={(checked) => setSettings({ ...settings, notifyGradePosted: checked })}
                />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Problemas de Frequência</p>
                  <p className="text-sm text-slate-500">Notificar quando aluno tiver muitas faltas</p>
                </div>
                <Switch
                  checked={settings.notifyAttendanceIssue}
                  onCheckedChange={(checked) => setSettings({ ...settings, notifyAttendanceIssue: checked })}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Security Settings */}
        <TabsContent value="seguranca">
          <Card>
            <CardHeader>
              <CardTitle>Configurações de Segurança</CardTitle>
              <CardDescription>
                Gerencie as políticas de segurança e privacidade
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Upload de Fotos de Alunos</p>
                  <p className="text-sm text-slate-500">Permitir upload de fotos no cadastro de alunos</p>
                </div>
                <Switch
                  checked={settings.allowStudentPhotoUpload}
                  onCheckedChange={(checked) => setSettings({ ...settings, allowStudentPhotoUpload: checked })}
                />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Aprovação do Responsável</p>
                  <p className="text-sm text-slate-500">Exigir aprovação do responsável para certas ações</p>
                </div>
                <Switch
                  checked={settings.requireGuardianApproval}
                  onCheckedChange={(checked) => setSettings({ ...settings, requireGuardianApproval: checked })}
                />
              </div>
              <div className="pt-4 border-t">
                <h4 className="font-medium mb-4">Conformidade LGPD</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Card className="p-4 bg-emerald-50 border-emerald-200">
                    <div className="flex items-center gap-2">
                      <Shield className="w-5 h-5 text-emerald-600" />
                      <span className="font-medium text-emerald-700">Criptografia de Dados</span>
                    </div>
                    <p className="text-sm text-emerald-600 mt-1">Ativo</p>
                  </Card>
                  <Card className="p-4 bg-emerald-50 border-emerald-200">
                    <div className="flex items-center gap-2">
                      <Shield className="w-5 h-5 text-emerald-600" />
                      <span className="font-medium text-emerald-700">Backup Automático</span>
                    </div>
                    <p className="text-sm text-emerald-600 mt-1">Diário</p>
                  </Card>
                  <Card className="p-4 bg-emerald-50 border-emerald-200">
                    <div className="flex items-center gap-2">
                      <Shield className="w-5 h-5 text-emerald-600" />
                      <span className="font-medium text-emerald-700">Logs de Auditoria</span>
                    </div>
                    <p className="text-sm text-emerald-600 mt-1">Ativo</p>
                  </Card>
                  <Card className="p-4 bg-emerald-50 border-emerald-200">
                    <div className="flex items-center gap-2">
                      <Shield className="w-5 h-5 text-emerald-600" />
                      <span className="font-medium text-emerald-700">Controle de Acesso</span>
                    </div>
                    <p className="text-sm text-emerald-600 mt-1">Por Perfil</p>
                  </Card>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Appearance Settings */}
        <TabsContent value="aparencia">
          <Card>
            <CardHeader>
              <CardTitle>Personalização Visual</CardTitle>
              <CardDescription>
                Customize a aparência do sistema
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <Label>Cor Principal</Label>
                <div className="flex items-center gap-3 mt-2">
                  <Input
                    type="color"
                    value={settings.primaryColor}
                    onChange={(e) => setSettings({ ...settings, primaryColor: e.target.value })}
                    className="w-16 h-10 p-1 cursor-pointer"
                  />
                  <Input
                    value={settings.primaryColor}
                    onChange={(e) => setSettings({ ...settings, primaryColor: e.target.value })}
                    className="w-32"
                  />
                </div>
              </div>
              <div className="grid grid-cols-6 gap-2">
                {['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'].map(color => (
                  <button
                    key={color}
                    onClick={() => setSettings({ ...settings, primaryColor: color })}
                    className={`w-full aspect-square rounded-lg transition-transform hover:scale-110 ${
                      settings.primaryColor === color ? 'ring-2 ring-offset-2 ring-slate-400' : ''
                    }`}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Save Button */}
      <div className="flex justify-end">
        <Button 
          onClick={handleSave} 
          disabled={saving}
          className="bg-indigo-600 hover:bg-indigo-700"
        >
          {saving ? (
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          ) : (
            <Save className="w-4 h-4 mr-2" />
          )}
          Salvar Configurações
        </Button>
      </div>
    </div>
  );
}