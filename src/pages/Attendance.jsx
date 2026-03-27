import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import PageHeader from '@/components/common/PageHeader';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Save, Calendar, Check, X, Clock, FileWarning, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { cn } from "@/lib/utils";
import { AttendanceApi, ClassApi, StudentApi } from '@/api/supabaseApi';
import { usePermissions } from '@/components/hooks/usePermissions';

export default function Attendance() {
  const { profileType } = usePermissions();
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [attendanceData, setAttendanceData] = useState({});
  
  const queryClient = useQueryClient();
  const canWriteAttendance = ['professor', 'coordenador', 'secretario', 'administrador'].includes(profileType);

  const { data: classes = [] } = useQuery({
    queryKey: ['classes'],
    queryFn: () => ClassApi.list(),
  });

  const { data: students = [] } = useQuery({
    queryKey: ['students'],
    queryFn: () => StudentApi.list(),
  });

  const { data: attendance = [], isLoading } = useQuery({
    queryKey: ['attendance', selectedClass, selectedDate],
    queryFn: () => AttendanceApi.filter({
      class_id: selectedClass,
      date: selectedDate,
    }),
    enabled: !!selectedClass && !!selectedDate,
  });

  const classStudents = students.filter(s => s.current_class_id === selectedClass && s.enrollment_status === 'ativo');

  useEffect(() => {
    if (attendance.length > 0) {
      const data = {};
      attendance.forEach(a => {
        data[a.student_id] = a.status;
      });
      setAttendanceData(data);
    } else {
      // Default all to present
      const data = {};
      classStudents.forEach(s => {
        data[s.id] = 'presente';
      });
      setAttendanceData(data);
    }
  }, [attendance, classStudents.length]);

  const bulkSaveMutation = useMutation({
    mutationFn: async (attendanceList) => {
      const promises = attendanceList.map(att => {
        const existing = attendance.find(a => a.student_id === att.student_id);
        if (existing) {
          return AttendanceApi.update(existing.id, att);
        } else {
          return AttendanceApi.create(att);
        }
      });
      return Promise.all(promises);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['attendance'] });
      toast.success('Frequência salva com sucesso!');
    },
  });

  const handleStatusChange = (studentId, status) => {
    if (!canWriteAttendance) return;
    setAttendanceData(prev => ({
      ...prev,
      [studentId]: status,
    }));
  };

  const handleSaveAll = () => {
    if (!canWriteAttendance) return;
    const attendanceList = Object.entries(attendanceData).map(([studentId, status]) => ({
      student_id: studentId,
      class_id: selectedClass,
      date: selectedDate,
      status,
    }));
    bulkSaveMutation.mutate(attendanceList);
  };

  const markAllAs = (status) => {
    if (!canWriteAttendance) return;
    const data = {};
    classStudents.forEach(s => {
      data[s.id] = status;
    });
    setAttendanceData(data);
  };

  const statusConfig = {
    presente: { icon: Check, color: 'bg-emerald-500 text-white hover:bg-emerald-600', label: 'P' },
    ausente: { icon: X, color: 'bg-rose-500 text-white hover:bg-rose-600', label: 'F' },
    justificado: { icon: FileWarning, color: 'bg-amber-500 text-white hover:bg-amber-600', label: 'J' },
    atrasado: { icon: Clock, color: 'bg-blue-500 text-white hover:bg-blue-600', label: 'A' },
  };

  const getStats = () => {
    const total = classStudents.length;
    const present = Object.values(attendanceData).filter(s => s === 'presente').length;
    const absent = Object.values(attendanceData).filter(s => s === 'ausente').length;
    const justified = Object.values(attendanceData).filter(s => s === 'justificado').length;
    const late = Object.values(attendanceData).filter(s => s === 'atrasado').length;
    return { total, present, absent, justified, late };
  };

  const stats = getStats();

  return (
    <div className="space-y-6">
      <PageHeader
          backTo="/Dashboard"
          backLabel="Dashboard"
        title="Controle de Frequência"
        subtitle={canWriteAttendance ? "Registre a presença dos alunos" : "Visualização da frequência dos alunos"}
      />

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <Label>Turma</Label>
              <Select value={selectedClass} onValueChange={setSelectedClass}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione a turma" />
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
              <Label>Data</Label>
              <Input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
              />
            </div>
            <div className="flex items-end gap-2">
              {canWriteAttendance && (
                <Button variant="outline" onClick={() => markAllAs('presente')}>
                  <Check className="w-4 h-4 mr-1" />
                  Todos Presentes
                </Button>
              )}
            </div>
            <div className="flex items-end">
              {canWriteAttendance && (
                <Button 
                  onClick={handleSaveAll}
                  disabled={!selectedClass || bulkSaveMutation.isPending}
                  className="w-full bg-indigo-600 hover:bg-indigo-700"
                >
                  <Save className="w-4 h-4 mr-2" />
                  Salvar Frequência
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Stats */}
      {selectedClass && (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <Card className="p-4">
            <div className="text-sm text-slate-500">Total</div>
            <div className="text-2xl font-bold">{stats.total}</div>
          </Card>
          <Card className="p-4 border-emerald-200 bg-emerald-50">
            <div className="text-sm text-emerald-600">Presentes</div>
            <div className="text-2xl font-bold text-emerald-700">{stats.present}</div>
          </Card>
          <Card className="p-4 border-rose-200 bg-rose-50">
            <div className="text-sm text-rose-600">Ausentes</div>
            <div className="text-2xl font-bold text-rose-700">{stats.absent}</div>
          </Card>
          <Card className="p-4 border-amber-200 bg-amber-50">
            <div className="text-sm text-amber-600">Justificados</div>
            <div className="text-2xl font-bold text-amber-700">{stats.justified}</div>
          </Card>
          <Card className="p-4 border-blue-200 bg-blue-50">
            <div className="text-sm text-blue-600">Atrasados</div>
            <div className="text-2xl font-bold text-blue-700">{stats.late}</div>
          </Card>
        </div>
      )}

      {/* Attendance List */}
      {selectedClass ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Calendar className="w-5 h-5" />
              {classes.find(c => c.id === selectedClass)?.name} - {format(new Date(selectedDate + 'T12:00:00'), "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex items-center justify-center h-32">
                <Loader2 className="w-6 h-6 animate-spin text-indigo-600" />
              </div>
            ) : classStudents.length === 0 ? (
              <div className="text-center py-8 text-slate-500">
                Nenhum aluno ativo encontrado nesta turma
              </div>
            ) : (
              <div className="space-y-2">
                {classStudents.map((student, index) => (
                  <div 
                    key={student.id} 
                    className="flex items-center justify-between p-3 rounded-xl hover:bg-slate-50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-sm text-slate-400 w-6">{index + 1}</span>
                      <Avatar className="w-10 h-10">
                        <AvatarFallback className="bg-indigo-100 text-indigo-700">
                          {student.full_name?.charAt(0)}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium">{student.full_name}</p>
                        <p className="text-sm text-slate-500">{student.registration_number}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {Object.entries(statusConfig).map(([status, config]) => (
                        <Button
                          key={status}
                          variant="outline"
                          size="sm"
                          onClick={() => handleStatusChange(student.id, status)}
                          disabled={!canWriteAttendance}
                          className={cn(
                            "w-10 h-10 p-0",
                            attendanceData[student.id] === status && config.color
                          )}
                        >
                          <config.icon className="w-4 h-4" />
                        </Button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="py-12">
            <div className="text-center text-slate-500">
              <Calendar className="w-12 h-12 mx-auto mb-4 text-slate-300" />
              <p>Selecione uma turma e data para registrar a frequência</p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}