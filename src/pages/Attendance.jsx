import React, { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { endOfMonth, format, startOfMonth } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { AlertTriangle, CalendarDays, Check, Clock, FileWarning, Loader2, Save, X } from 'lucide-react';
import { toast } from 'sonner';

import { useAuth } from '@/lib/AuthContext';
import { AttendanceApi, ClassApi, StudentApi, TeacherApi } from '@/api/supabaseApi';
import PageHeader from '@/components/common/PageHeader';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Calendar as CalendarPicker } from '@/components/ui/calendar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { usePermissions } from '@/components/hooks/usePermissions';
import { supabase } from '@/lib/supabase';
import { cn } from '@/lib/utils';
import {
  ATTENDANCE_STATUSES,
  buildDailyAttendancePayloads,
  buildDailyAttendanceState,
  mapAttendanceRecordsByStudent,
  summarizeAttendanceCalendar,
  summarizeAttendanceState,
} from '@/lib/contracts/attendance';
import { canWriteAttendance as canWriteAttendanceByPermission } from '@/lib/contracts/access';

function toDateKey(value) {
  return format(value, 'yyyy-MM-dd');
}

function fromDateKey(value) {
  return new Date(`${value}T12:00:00`);
}

async function listDailyAttendanceRecords(classId, date) {
  const { data, error } = await supabase
    .from('attendance')
    .select('*')
    .eq('class_id', classId)
    .eq('date', date)
    .is('subject_id', null)
    .is('lesson_number', null)
    .order('updated_at', { ascending: false });

  if (error) throw error;
  return data ?? [];
}

async function listMonthlyAttendanceRecords(classId, monthDate) {
  const { data, error } = await supabase
    .from('attendance')
    .select('*')
    .eq('class_id', classId)
    .gte('date', toDateKey(startOfMonth(monthDate)))
    .lte('date', toDateKey(endOfMonth(monthDate)))
    .is('subject_id', null)
    .is('lesson_number', null)
    .order('date', { ascending: true })
    .order('updated_at', { ascending: false });

  if (error) throw error;
  return data ?? [];
}

const STATUS_CONFIG = {
  [ATTENDANCE_STATUSES.PRESENT]: {
    icon: Check,
    color: 'bg-emerald-500 text-white hover:bg-emerald-600',
    title: 'Presente',
  },
  [ATTENDANCE_STATUSES.ABSENT]: {
    icon: X,
    color: 'bg-rose-500 text-white hover:bg-rose-600',
    title: 'Falta',
  },
  [ATTENDANCE_STATUSES.JUSTIFIED]: {
    icon: FileWarning,
    color: 'bg-amber-500 text-white hover:bg-amber-600',
    title: 'Justificado',
  },
  [ATTENDANCE_STATUSES.LATE]: {
    icon: Clock,
    color: 'bg-blue-500 text-white hover:bg-blue-600',
    title: 'Atrasado',
  },
};

export default function Attendance() {
  const { user } = useAuth();
  const { profileType } = usePermissions();
  const queryClient = useQueryClient();

  const canWriteAttendance = canWriteAttendanceByPermission(profileType);
  const today = new Date();

  const [selectedClass, setSelectedClass] = useState('');
  const [selectedDate, setSelectedDate] = useState(toDateKey(today));
  const [calendarMonth, setCalendarMonth] = useState(today);
  const [attendanceData, setAttendanceData] = useState({});

  const { data: classes = [] } = useQuery({
    queryKey: ['classes-attendance'],
    queryFn: () => ClassApi.list('name', 300),
  });

  const { data: teacherRecords = [] } = useQuery({
    queryKey: ['teacher-attendance-link', user?.email],
    queryFn: () => TeacherApi.filter({ email: user.email }),
    enabled: !!user?.email && canWriteAttendance,
  });

  const teacherId = teacherRecords[0]?.id ?? null;
  const teacherLinkMissing = profileType === 'professor' && !teacherId;

  const availableClasses = classes.filter((classItem) => {
    if (classItem?.status === 'encerrada') return false;
    if (profileType !== 'professor') return true;
    if (!teacherId) return false;

    const teacherIds = Array.isArray(classItem.teacher_ids) ? classItem.teacher_ids : [];
    return teacherIds.includes(teacherId) || classItem.coordinator_id === teacherId;
  });

  useEffect(() => {
    if (selectedClass && availableClasses.some((classItem) => classItem.id === selectedClass)) return;
    setSelectedClass(availableClasses[0]?.id ?? '');
  }, [availableClasses, selectedClass]);

  const { data: students = [], isLoading: studentsLoading } = useQuery({
    queryKey: ['attendance-students', selectedClass],
    queryFn: () => StudentApi.filter({
      current_class_id: selectedClass,
      enrollment_status: 'ativo',
    }, 'full_name', 500),
    enabled: !!selectedClass,
  });

  const { data: attendance = [], isLoading: attendanceLoading } = useQuery({
    queryKey: ['attendance-daily-call', selectedClass, selectedDate],
    queryFn: () => listDailyAttendanceRecords(selectedClass, selectedDate),
    enabled: !!selectedClass && !!selectedDate,
  });

  const { data: monthAttendance = [], isLoading: monthAttendanceLoading } = useQuery({
    queryKey: ['attendance-month-daily-call', selectedClass, format(calendarMonth, 'yyyy-MM')],
    queryFn: () => listMonthlyAttendanceRecords(selectedClass, calendarMonth),
    enabled: !!selectedClass,
  });

  const classStudents = students.filter((student) => student.current_class_id === selectedClass);
  const selectedClassRecord = availableClasses.find((classItem) => classItem.id === selectedClass);
  const selectedDateObject = fromDateKey(selectedDate);
  const existingAttendanceByStudent = mapAttendanceRecordsByStudent(attendance);

  useEffect(() => {
    if (!selectedClass) {
      setAttendanceData({});
      return;
    }

    setAttendanceData(buildDailyAttendanceState(classStudents, attendance));
  }, [attendance, classStudents, selectedClass]);

  const monthlySummary = summarizeAttendanceCalendar(monthAttendance, classStudents.length);
  const selectedDaySummary = monthlySummary[selectedDate] ?? null;
  const completeDays = Object.entries(monthlySummary)
    .filter(([, summary]) => summary.coverage === 'complete')
    .map(([date]) => fromDateKey(date));
  const partialDays = Object.entries(monthlySummary)
    .filter(([, summary]) => summary.coverage === 'partial')
    .map(([date]) => fromDateKey(date));
  const monthSummaryTotals = {
    recordedDays: Object.keys(monthlySummary).length,
    completeDays: Object.values(monthlySummary).filter((summary) => summary.coverage === 'complete').length,
    partialDays: Object.values(monthlySummary).filter((summary) => summary.coverage === 'partial').length,
  };
  const stats = summarizeAttendanceState(attendanceData, classStudents);
  const isLoading = studentsLoading || attendanceLoading;

  const bulkSaveMutation = useMutation({
    mutationFn: async (attendanceList) => Promise.all(attendanceList.map((attendanceItem) => {
      const existing = existingAttendanceByStudent[attendanceItem.student_id];
      return existing
        ? AttendanceApi.update(existing.id, attendanceItem)
        : AttendanceApi.create(attendanceItem);
    })),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['attendance'] });
      queryClient.invalidateQueries({ queryKey: ['attendance-daily-call'] });
      queryClient.invalidateQueries({ queryKey: ['attendance-month-daily-call'] });
      toast.success('Chamada salva com sucesso!');
    },
  });

  const handleStatusChange = (studentId, status) => {
    if (!canWriteAttendance) return;

    setAttendanceData((prev) => ({
      ...prev,
      [studentId]: status,
    }));
  };

  const handleSaveAll = () => {
    if (!canWriteAttendance) return;

    if (!selectedClass) {
      toast.warning('Selecione uma turma antes de salvar a chamada.');
      return;
    }

    if (classStudents.length === 0) {
      toast.warning('Nao ha alunos ativos para registrar nesta turma.');
      return;
    }

    const attendanceList = buildDailyAttendancePayloads({
      attendanceState: attendanceData,
      classId: selectedClass,
      date: selectedDate,
      teacherId,
    });

    bulkSaveMutation.mutate(attendanceList);
  };

  const markAllAs = (status) => {
    if (!canWriteAttendance) return;

    const nextState = {};
    classStudents.forEach((student) => {
      nextState[student.id] = status;
    });
    setAttendanceData(nextState);
  };

  const handleSelectDate = (date) => {
    if (!date) return;
    setSelectedDate(toDateKey(date));
    setCalendarMonth(date);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        backTo="/Dashboard"
        backLabel="Dashboard"
        title="Chamada Diaria"
        subtitle={canWriteAttendance
          ? 'Selecione a turma, escolha o dia no calendario e registre a presenca da turma.'
          : 'Acompanhe a chamada diaria registrada por turma.'}
      />

      <Card>
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-[minmax(0,2fr)_auto]">
            <div>
              <Label>Turma</Label>
              <Select value={selectedClass} onValueChange={setSelectedClass}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione a turma" />
                </SelectTrigger>
                <SelectContent>
                  {availableClasses.map((classItem) => (
                    <SelectItem key={classItem.id} value={classItem.id}>
                      {classItem.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-end gap-2">
              <Button
                variant="outline"
                onClick={() => handleSelectDate(new Date())}
                disabled={!selectedClass}
              >
                Hoje
              </Button>
              {canWriteAttendance && (
                <Button
                  onClick={handleSaveAll}
                  disabled={!selectedClass || bulkSaveMutation.isPending || classStudents.length === 0}
                  className="bg-indigo-600 hover:bg-indigo-700"
                >
                  {bulkSaveMutation.isPending ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="mr-2 h-4 w-4" />
                  )}
                  Salvar Chamada
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {teacherLinkMissing && (
        <Card className="border-amber-200 bg-amber-50">
          <CardContent className="flex items-start gap-3 pt-6 text-amber-900">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
            <div className="space-y-1">
              <p className="font-medium">Professor sem vinculo na tabela de docentes</p>
              <p className="text-sm text-amber-800">
                A chamada diaria tenta localizar o professor em <code>teachers</code> pelo e-mail do usuario para restringir as turmas e gravar o docente responsavel.
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {selectedClass ? (
        <>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
            <Card className="p-4">
              <div className="text-sm text-slate-500">Total</div>
              <div className="text-2xl font-bold">{stats.total}</div>
            </Card>
            <Card className="border-emerald-200 bg-emerald-50 p-4">
              <div className="text-sm text-emerald-600">Presentes</div>
              <div className="text-2xl font-bold text-emerald-700">{stats.present}</div>
            </Card>
            <Card className="border-rose-200 bg-rose-50 p-4">
              <div className="text-sm text-rose-600">Ausentes</div>
              <div className="text-2xl font-bold text-rose-700">{stats.absent}</div>
            </Card>
            <Card className="border-amber-200 bg-amber-50 p-4">
              <div className="text-sm text-amber-600">Justificados</div>
              <div className="text-2xl font-bold text-amber-700">{stats.justified}</div>
            </Card>
            <Card className="border-blue-200 bg-blue-50 p-4">
              <div className="text-sm text-blue-600">Atrasados</div>
              <div className="text-2xl font-bold text-blue-700">{stats.late}</div>
            </Card>
          </div>

          <div className="grid gap-6 lg:grid-cols-[340px_minmax(0,1fr)]">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <CalendarDays className="h-5 w-5" />
                  Calendario de Chamada
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <CalendarPicker
                  mode="single"
                  locale={ptBR}
                  month={calendarMonth}
                  onMonthChange={setCalendarMonth}
                  selected={selectedDateObject}
                  onSelect={handleSelectDate}
                  modifiers={{
                    complete: completeDays,
                    partial: partialDays,
                  }}
                  modifiersClassNames={{
                    complete: 'bg-emerald-100 text-emerald-700 font-semibold',
                    partial: 'bg-amber-100 text-amber-700 font-semibold',
                  }}
                  className="rounded-xl border"
                />

                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                    <div className="text-xs text-slate-500">Dias com chamada</div>
                    <div className="text-xl font-semibold">{monthSummaryTotals.recordedDays}</div>
                  </div>
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3">
                    <div className="text-xs text-emerald-600">Completos</div>
                    <div className="text-xl font-semibold text-emerald-700">{monthSummaryTotals.completeDays}</div>
                  </div>
                  <div className="rounded-xl border border-amber-200 bg-amber-50 p-3">
                    <div className="text-xs text-amber-600">Parciais</div>
                    <div className="text-xl font-semibold text-amber-700">{monthSummaryTotals.partialDays}</div>
                  </div>
                </div>

                <div className="space-y-2 text-sm text-slate-600">
                  <div className="flex items-center gap-2">
                    <span className="inline-block h-3 w-3 rounded-full bg-emerald-200" />
                    Dia com chamada completa
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="inline-block h-3 w-3 rounded-full bg-amber-200" />
                    Dia com chamada parcial
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm">
                  <div className="font-medium text-slate-900">
                    {format(selectedDateObject, "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}
                  </div>
                  <div className="mt-2 text-slate-600">
                    {selectedDaySummary
                      ? `${selectedDaySummary.recordedCount} aluno(s) ja possuem chamada registrada neste dia.`
                      : 'Nenhuma chamada diaria salva para a data selecionada.'}
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between gap-4">
                <div>
                  <CardTitle className="text-lg">
                    {selectedClassRecord?.name} - {format(selectedDateObject, "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}
                  </CardTitle>
                  <p className="mt-1 text-sm text-slate-500">
                    Marque a presenca ou falta dos alunos da turma no dia selecionado.
                  </p>
                </div>

                {canWriteAttendance && (
                  <div className="flex flex-wrap items-center gap-2">
                    <Button variant="outline" onClick={() => markAllAs(ATTENDANCE_STATUSES.PRESENT)}>
                      <Check className="mr-1 h-4 w-4" />
                      Todos Presentes
                    </Button>
                    <Button variant="outline" onClick={() => markAllAs(ATTENDANCE_STATUSES.ABSENT)}>
                      <X className="mr-1 h-4 w-4" />
                      Todos Faltaram
                    </Button>
                  </div>
                )}
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <div className="flex h-32 items-center justify-center">
                    <Loader2 className="h-6 w-6 animate-spin text-indigo-600" />
                  </div>
                ) : classStudents.length === 0 ? (
                  <div className="py-8 text-center text-slate-500">
                    Nenhum aluno ativo encontrado nesta turma.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {classStudents.map((student, index) => (
                      <div
                        key={student.id}
                        className="flex items-center justify-between rounded-xl border border-slate-100 p-3 transition-colors hover:bg-slate-50"
                      >
                        <div className="flex items-center gap-3">
                          <span className="w-6 text-sm text-slate-400">{index + 1}</span>
                          <Avatar className="h-10 w-10">
                            <AvatarFallback className="bg-indigo-100 text-indigo-700">
                              {student.full_name?.charAt(0)}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium">{student.full_name}</p>
                            <p className="text-sm text-slate-500">{student.registration_number || 'Sem matricula'}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          {Object.entries(STATUS_CONFIG).map(([status, config]) => (
                            <Button
                              key={status}
                              variant="outline"
                              size="sm"
                              title={config.title}
                              onClick={() => handleStatusChange(student.id, status)}
                              disabled={!canWriteAttendance}
                              className={cn(
                                'h-10 w-10 p-0',
                                attendanceData[student.id] === status && config.color,
                              )}
                            >
                              <config.icon className="h-4 w-4" />
                            </Button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </>
      ) : (
        <Card>
          <CardContent className="py-12">
            <div className="text-center text-slate-500">
              {monthAttendanceLoading ? (
                <Loader2 className="mx-auto mb-4 h-12 w-12 animate-spin text-slate-300" />
              ) : (
                <CalendarDays className="mx-auto mb-4 h-12 w-12 text-slate-300" />
              )}
              <p>
                {profileType === 'professor'
                  ? 'Nenhuma turma disponivel para este professor.'
                  : 'Selecione uma turma para registrar a chamada diaria.'}
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
