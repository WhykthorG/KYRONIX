import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer 
} from 'recharts';

const COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#3b82f6'];

export default function TeacherAnalytics({ stats }) {
  // Distribuição de notas
  const gradeDistribution = [
    { range: '9-10', count: stats.grades.filter(g => g.score >= 9).length },
    { range: '7-8.9', count: stats.grades.filter(g => g.score >= 7 && g.score < 9).length },
    { range: '5-6.9', count: stats.grades.filter(g => g.score >= 5 && g.score < 7).length },
    { range: '0-4.9', count: stats.grades.filter(g => g.score < 5).length }
  ];

  // Performance por bimestre
  const bimesterData = [1, 2, 3, 4].map(bim => {
    const bimGrades = stats.grades.filter(g => g.bimester === bim);
    const avg = bimGrades.length > 0
      ? (bimGrades.reduce((sum, g) => sum + (g.score || 0), 0) / bimGrades.length).toFixed(1)
      : 0;
    return {
      bimestre: `${bim}º Bim`,
      media: parseFloat(avg)
    };
  });

  // Taxa de submissão de atividades
  const submissionRate = stats.assignments.map(assignment => {
    const subs = stats.submissions.filter(s => s.assignment_id === assignment.id);
    return {
      name: assignment.title.substring(0, 20) + '...',
      taxa: Math.round((subs.length / (stats.totalStudents || 1)) * 100)
    };
  }).slice(0, 5);

  // Distribuição de presença
  const attendanceData = [
    { name: 'Presentes', value: stats.attendance.filter(a => a.status === 'presente').length, color: '#10b981' },
    { name: 'Ausentes', value: stats.attendance.filter(a => a.status === 'ausente').length, color: '#ef4444' },
    { name: 'Justificados', value: stats.attendance.filter(a => a.status === 'justificado').length, color: '#f59e0b' },
    { name: 'Atrasados', value: stats.attendance.filter(a => a.status === 'atrasado').length, color: '#8b5cf6' }
  ];

  return (
    <div className="grid gap-6">
      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Distribuição de Notas</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={gradeDistribution}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="range" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="#6366f1" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Performance por Bimestre</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={bimesterData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="bimestre" />
                <YAxis domain={[0, 10]} />
                <Tooltip />
                <Line type="monotone" dataKey="media" stroke="#8b5cf6" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Taxa de Entrega de Atividades</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={submissionRate} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" domain={[0, 100]} />
                <YAxis type="category" dataKey="name" width={150} />
                <Tooltip />
                <Bar dataKey="taxa" fill="#10b981" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Distribuição de Frequência</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={attendanceData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {attendanceData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Resumo de Atividades</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-4 gap-4">
            <div className="p-4 bg-indigo-50 rounded-lg">
              <p className="text-sm text-indigo-600 font-medium">Total de Atividades</p>
              <p className="text-2xl font-bold text-indigo-900 mt-1">{stats.totalAssignments}</p>
            </div>
            <div className="p-4 bg-green-50 rounded-lg">
              <p className="text-sm text-green-600 font-medium">Submissões Recebidas</p>
              <p className="text-2xl font-bold text-green-900 mt-1">{stats.submissions.length}</p>
            </div>
            <div className="p-4 bg-orange-50 rounded-lg">
              <p className="text-sm text-orange-600 font-medium">Aguardando Correção</p>
              <p className="text-2xl font-bold text-orange-900 mt-1">
                {stats.submissions.filter(s => s.status === 'entregue').length}
              </p>
            </div>
            <div className="p-4 bg-blue-50 rounded-lg">
              <p className="text-sm text-blue-600 font-medium">Já Corrigidas</p>
              <p className="text-2xl font-bold text-blue-900 mt-1">
                {stats.submissions.filter(s => s.status === 'avaliada').length}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}