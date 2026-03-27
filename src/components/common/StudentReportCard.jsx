import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { GradeApi, AttendanceApi, SubjectApi } from '@/api/supabaseApi';
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Loader2, TrendingUp, TrendingDown, BookOpen, Calendar } from 'lucide-react';

function GradeBadge({ score }) {
  if (score === null || score === undefined || score === '') return <span className="text-slate-400 text-sm">—</span>;
  const s = parseFloat(score);
  if (s >= 7) return <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200 border">{s.toFixed(1)}</Badge>;
  if (s >= 5) return <Badge className="bg-amber-100 text-amber-700 border-amber-200 border">{s.toFixed(1)}</Badge>;
  return <Badge className="bg-rose-100 text-rose-700 border-rose-200 border">{s.toFixed(1)}</Badge>;
}

function SituationBadge({ avg }) {
  if (avg === null || avg === undefined) return <span className="text-slate-400 text-sm">—</span>;
  if (avg >= 7) return <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200 border">Aprovado</Badge>;
  if (avg >= 5) return <Badge className="bg-amber-100 text-amber-700 border-amber-200 border">Recuperação</Badge>;
  return <Badge className="bg-rose-100 text-rose-700 border-rose-200 border">Reprovado</Badge>;
}

export default function StudentReportCard({ studentId }) {
  const { data: grades = [], isLoading: loadingGrades } = useQuery({
    queryKey: ['grades-student', studentId],
    queryFn: () => GradeApi.filter({ student_id: studentId }),
    enabled: !!studentId,
  });

  const { data: attendance = [], isLoading: loadingAtt } = useQuery({
    queryKey: ['attendance-student', studentId],
    queryFn: () => AttendanceApi.filter({ student_id: studentId }),
    enabled: !!studentId,
  });

  const { data: subjects = [] } = useQuery({
    queryKey: ['subjects'],
    queryFn: () => SubjectApi.list(),
  });

  const isLoading = loadingGrades || loadingAtt;

  const gradesBySubject = React.useMemo(() => {
    const map = {};
    grades.forEach(g => {
      if (!map[g.subject_id]) map[g.subject_id] = { b1: null, b2: null, b3: null, b4: null };
      if (g.bimester >= 1 && g.bimester <= 4) map[g.subject_id][`b${g.bimester}`] = g.score;
    });
    return map;
  }, [grades]);

  const subjectIds = Object.keys(gradesBySubject);
  const getSubjectName = (id) => subjects.find(s => s.id === id)?.name || 'Disciplina';
  const calcAvg = (d) => {
    const vals = [d.b1, d.b2, d.b3, d.b4].filter(v => v !== null && v !== undefined);
    return vals.length === 0 ? null : vals.reduce((a, b) => a + b, 0) / vals.length;
  };

  const attStats = React.useMemo(() => {
    const total = attendance.length;
    const present = attendance.filter(a => ['presente', 'atrasado'].includes(a.status)).length;
    const absent = attendance.filter(a => a.status === 'ausente').length;
    const justified = attendance.filter(a => a.status === 'justificado').length;
    const rate = total > 0 ? Math.round((present / total) * 100) : null;
    return { total, present, absent, justified, rate };
  }, [attendance]);

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="flex gap-2 mb-4">
          <Skeleton className="h-10 w-32" />
          <Skeleton className="h-10 w-32" />
        </div>
        <Skeleton className="h-[400px] w-full rounded-xl" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <Tabs defaultValue="grades">
        <TabsList className="grid grid-cols-2 w-full">
          <TabsTrigger value="grades" className="flex items-center gap-2"><BookOpen className="w-4 h-4" /> Boletim</TabsTrigger>
          <TabsTrigger value="attendance" className="flex items-center gap-2"><Calendar className="w-4 h-4" /> Frequência</TabsTrigger>
        </TabsList>

        <TabsContent value="grades" className="mt-4">
          {subjectIds.length === 0 ? (
            <div className="text-center py-10 text-slate-500">
              <BookOpen className="w-10 h-10 mx-auto mb-3 text-slate-300" />
              <p>Nenhuma nota registrada ainda.</p>
            </div>
          ) : (
            <div className="rounded-xl border overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="bg-slate-50">
                    <TableHead className="font-semibold">Disciplina</TableHead>
                    <TableHead className="text-center">1º Bim</TableHead>
                    <TableHead className="text-center">2º Bim</TableHead>
                    <TableHead className="text-center">3º Bim</TableHead>
                    <TableHead className="text-center">4º Bim</TableHead>
                    <TableHead className="text-center font-semibold">Média</TableHead>
                    <TableHead className="text-center">Situação</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {subjectIds.map(subId => {
                    const d = gradesBySubject[subId];
                    const avg = calcAvg(d);
                    return (
                      <TableRow key={subId}>
                        <TableCell className="font-medium">{getSubjectName(subId)}</TableCell>
                        <TableCell className="text-center"><GradeBadge score={d.b1} /></TableCell>
                        <TableCell className="text-center"><GradeBadge score={d.b2} /></TableCell>
                        <TableCell className="text-center"><GradeBadge score={d.b3} /></TableCell>
                        <TableCell className="text-center"><GradeBadge score={d.b4} /></TableCell>
                        <TableCell className="text-center"><GradeBadge score={avg} /></TableCell>
                        <TableCell className="text-center"><SituationBadge avg={avg} /></TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </TabsContent>

        <TabsContent value="attendance" className="mt-4 space-y-4">
          {attStats.total === 0 ? (
            <div className="text-center py-10 text-slate-500">
              <Calendar className="w-10 h-10 mx-auto mb-3 text-slate-300" />
              <p>Nenhuma frequência registrada ainda.</p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <Card className="p-4"><p className="text-xs text-slate-500 mb-1">Total de aulas</p><p className="text-2xl font-bold">{attStats.total}</p></Card>
                <Card className="p-4 border-emerald-200 bg-emerald-50"><p className="text-xs text-emerald-600 mb-1">Presenças</p><p className="text-2xl font-bold text-emerald-700">{attStats.present}</p></Card>
                <Card className="p-4 border-rose-200 bg-rose-50"><p className="text-xs text-rose-600 mb-1">Faltas</p><p className="text-2xl font-bold text-rose-700">{attStats.absent}</p></Card>
                <Card className="p-4 border-amber-200 bg-amber-50"><p className="text-xs text-amber-600 mb-1">Justificadas</p><p className="text-2xl font-bold text-amber-700">{attStats.justified}</p></Card>
              </div>
              {attStats.rate !== null && (
                <Card className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-slate-700">Taxa de Frequência</span>
                    <span className={`text-sm font-bold ${attStats.rate >= 75 ? 'text-emerald-600' : 'text-rose-600'}`}>{attStats.rate}%</span>
                  </div>
                  <Progress value={attStats.rate} className="h-3" />
                  <p className={`text-xs mt-2 flex items-center gap-1 ${attStats.rate >= 75 ? 'text-emerald-600' : 'text-rose-600'}`}>
                    {attStats.rate >= 75 ? <><TrendingUp className="w-3 h-3" /> Frequência regular</> : <><TrendingDown className="w-3 h-3" /> Abaixo do mínimo exigido (75%)</>}
                  </p>
                </Card>
              )}
            </>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
