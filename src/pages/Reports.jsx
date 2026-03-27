import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import PageHeader from '@/components/common/PageHeader';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  BarChart3, PieChart, TrendingUp, Users, GraduationCap, 
  Calendar, Download, FileText, Loader2 
} from 'lucide-react';
import { AttendanceApi, GradeApi, StudentApi } from '@/api/supabaseApi';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart as RechartsPie, Pie, Cell, LineChart, Line, Legend
} from 'recharts';

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];

export default function Reports() {
  const [selectedReport, setSelectedReport] = useState('alunos');

  const { data: students = [], isLoading: loadingStudents } = useQuery({
    queryKey: ['students'],
    queryFn: () => StudentApi.list(),
  });

  const { data: grades = [], isLoading: loadingGrades } = useQuery({
    queryKey: ['grades'],
    queryFn: () => GradeApi.list(),
  });

  const { data: attendance = [], isLoading: loadingAttendance } = useQuery({
    queryKey: ['attendance'],
    queryFn: () => AttendanceApi.list(),
  });

  const isLoading = loadingStudents || loadingGrades || loadingAttendance;

  // Students by status
  const studentsByStatus = [
    { name: 'Ativos', value: students.filter(s => s.enrollment_status === 'ativo').length },
    { name: 'Pendentes', value: students.filter(s => s.enrollment_status === 'pendente').length },
    { name: 'Inativos', value: students.filter(s => s.enrollment_status === 'inativo').length },
    { name: 'Transferidos', value: students.filter(s => s.enrollment_status === 'transferido').length },
  ].filter(d => d.value > 0);

  // Students by shift
  const studentsByShift = [
    { name: 'Matutino', value: students.filter(s => s.shift === 'matutino').length },
    { name: 'Vespertino', value: students.filter(s => s.shift === 'vespertino').length },
    { name: 'Noturno', value: students.filter(s => s.shift === 'noturno').length },
    { name: 'Integral', value: students.filter(s => s.shift === 'integral').length },
  ].filter(d => d.value > 0);

  // Grade distribution
  const gradeDistribution = [
    { range: '0-2', count: grades.filter(g => g.score >= 0 && g.score < 2).length },
    { range: '2-4', count: grades.filter(g => g.score >= 2 && g.score < 4).length },
    { range: '4-6', count: grades.filter(g => g.score >= 4 && g.score < 6).length },
    { range: '6-8', count: grades.filter(g => g.score >= 6 && g.score < 8).length },
    { range: '8-10', count: grades.filter(g => g.score >= 8 && g.score <= 10).length },
  ];

  // Attendance by status
  const attendanceByStatus = [
    { name: 'Presentes', value: attendance.filter(a => a.status === 'presente').length },
    { name: 'Ausentes', value: attendance.filter(a => a.status === 'ausente').length },
    { name: 'Justificados', value: attendance.filter(a => a.status === 'justificado').length },
    { name: 'Atrasados', value: attendance.filter(a => a.status === 'atrasado').length },
  ].filter(d => d.value > 0);

  const reportTypes = [
    { id: 'alunos', name: 'Alunos', icon: GraduationCap },
    { id: 'notas', name: 'Notas', icon: BarChart3 },
    { id: 'frequencia', name: 'Frequência', icon: Calendar },
  ];

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div>
          <Skeleton className="h-8 w-48 mb-2" />
          <Skeleton className="h-4 w-64" />
        </div>
        <div className="flex gap-3">
          {[1,2,3].map(i => <Skeleton key={i} className="h-10 w-24" />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Skeleton className="h-80 rounded-xl" />
          <Skeleton className="h-80 rounded-xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
          backTo="/Dashboard"
          backLabel="Dashboard"
        title="Relatórios"
        subtitle="Análises e indicadores do sistema"
      />

      {/* Report Type Selection */}
      <div className="flex flex-wrap gap-3">
        {reportTypes.map(report => (
          <Button
            key={report.id}
            variant={selectedReport === report.id ? 'default' : 'outline'}
            onClick={() => setSelectedReport(report.id)}
            className={selectedReport === report.id ? 'bg-indigo-600 hover:bg-indigo-700' : ''}
          >
            <report.icon className="w-4 h-4 mr-2" />
            {report.name}
          </Button>
        ))}
      </div>

      {/* Students Report */}
      {selectedReport === 'alunos' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Alunos por Status</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <RechartsPie>
                    <Pie
                      data={studentsByStatus}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      fill="#8884d8"
                      paddingAngle={5}
                      dataKey="value"
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    >
                      {studentsByStatus.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </RechartsPie>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Alunos por Turno</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={studentsByShift}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="name" stroke="#64748b" fontSize={12} />
                    <YAxis stroke="#64748b" fontSize={12} />
                    <Tooltip />
                    <Bar dataKey="value" fill="#6366f1" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card className="lg:col-span-2">
            <CardContent className="p-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                <div className="text-center p-4 bg-indigo-50 rounded-xl">
                  <p className="text-3xl font-bold text-indigo-600">{students.length}</p>
                  <p className="text-sm text-slate-600">Total de Alunos</p>
                </div>
                <div className="text-center p-4 bg-emerald-50 rounded-xl">
                  <p className="text-3xl font-bold text-emerald-600">
                    {students.filter(s => s.enrollment_status === 'ativo').length}
                  </p>
                  <p className="text-sm text-slate-600">Alunos Ativos</p>
                </div>
                <div className="text-center p-4 bg-amber-50 rounded-xl">
                  <p className="text-3xl font-bold text-amber-600">
                    {students.filter(s => s.scholarship_percentage > 0).length}
                  </p>
                  <p className="text-sm text-slate-600">Com Bolsa</p>
                </div>
                <div className="text-center p-4 bg-purple-50 rounded-xl">
                  <p className="text-3xl font-bold text-purple-600">
                    {students.filter(s => s.uses_transport).length}
                  </p>
                  <p className="text-sm text-slate-600">Usam Transporte</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Grades Report */}
      {selectedReport === 'notas' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Distribuição de Notas</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={gradeDistribution}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="range" stroke="#64748b" fontSize={12} />
                    <YAxis stroke="#64748b" fontSize={12} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#10b981" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="space-y-6">
                <div className="text-center p-4 bg-slate-50 rounded-xl">
                  <p className="text-3xl font-bold text-slate-700">{grades.length}</p>
                  <p className="text-sm text-slate-600">Total de Notas Lançadas</p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-4 bg-emerald-50 rounded-xl">
                    <p className="text-2xl font-bold text-emerald-600">
                      {grades.filter(g => g.score >= 7).length}
                    </p>
                    <p className="text-sm text-slate-600">Aprovados (≥7)</p>
                  </div>
                  <div className="text-center p-4 bg-amber-50 rounded-xl">
                    <p className="text-2xl font-bold text-amber-600">
                      {grades.filter(g => g.score >= 5 && g.score < 7).length}
                    </p>
                    <p className="text-sm text-slate-600">Recuperação</p>
                  </div>
                  <div className="text-center p-4 bg-rose-50 rounded-xl">
                    <p className="text-2xl font-bold text-rose-600">
                      {grades.filter(g => g.score < 5).length}
                    </p>
                    <p className="text-sm text-slate-600">Reprovados (&lt;5)</p>
                  </div>
                  <div className="text-center p-4 bg-blue-50 rounded-xl">
                    <p className="text-2xl font-bold text-blue-600">
                      {grades.length > 0 
                        ? (grades.reduce((acc, g) => acc + (g.score || 0), 0) / grades.length).toFixed(1)
                        : 0
                      }
                    </p>
                    <p className="text-sm text-slate-600">Média Geral</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Attendance Report */}
      {selectedReport === 'frequencia' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Frequência por Status</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <RechartsPie>
                    <Pie
                      data={attendanceByStatus}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      fill="#8884d8"
                      paddingAngle={5}
                      dataKey="value"
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    >
                      {attendanceByStatus.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </RechartsPie>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="space-y-4">
                <div className="text-center p-4 bg-slate-50 rounded-xl">
                  <p className="text-3xl font-bold text-slate-700">{attendance.length}</p>
                  <p className="text-sm text-slate-600">Total de Registros</p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-4 bg-emerald-50 rounded-xl">
                    <p className="text-2xl font-bold text-emerald-600">
                      {attendance.filter(a => a.status === 'presente').length}
                    </p>
                    <p className="text-sm text-slate-600">Presenças</p>
                  </div>
                  <div className="text-center p-4 bg-rose-50 rounded-xl">
                    <p className="text-2xl font-bold text-rose-600">
                      {attendance.filter(a => a.status === 'ausente').length}
                    </p>
                    <p className="text-sm text-slate-600">Faltas</p>
                  </div>
                </div>
                <div className="text-center p-4 bg-indigo-50 rounded-xl">
                  <p className="text-3xl font-bold text-indigo-600">
                    {attendance.length > 0 
                      ? ((attendance.filter(a => a.status === 'presente').length / attendance.length) * 100).toFixed(1)
                      : 0
                    }%
                  </p>
                  <p className="text-sm text-slate-600">Taxa de Presença</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

    </div>
  );
}