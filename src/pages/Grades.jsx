import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import PageHeader from '@/components/common/PageHeader';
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
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Save, Search, Filter, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { ClassApi, GradeApi, StudentApi, SubjectApi } from '@/api/supabaseApi';
import { usePermissions } from '@/components/hooks/usePermissions';

export default function Grades() {
  const { profileType } = usePermissions();
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('');
  const [selectedBimester, setSelectedBimester] = useState('1');
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({});
  const [gradesData, setGradesData] = useState({});
  
  const queryClient = useQueryClient();
  const canWriteGrades = ['professor', 'coordenador', 'secretario', 'administrador'].includes(profileType);

  const { data: classes = [] } = useQuery({
    queryKey: ['classes'],
    queryFn: () => ClassApi.list(),
  });

  const { data: subjects = [] } = useQuery({
    queryKey: ['subjects'],
    queryFn: () => SubjectApi.list(),
  });

  const { data: students = [] } = useQuery({
    queryKey: ['students'],
    queryFn: () => StudentApi.list(),
  });

  const { data: grades = [], isLoading } = useQuery({
    queryKey: ['grades', selectedClass, selectedSubject, selectedBimester],
    queryFn: () => GradeApi.filter({
      class_id: selectedClass,
      subject_id: selectedSubject,
      bimester: Number(selectedBimester),
    }),
    enabled: !!selectedClass && !!selectedSubject,
  });

  const createMutation = useMutation({
    mutationFn: (data) => GradeApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['grades'] });
      toast.success('Nota lançada com sucesso!');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => GradeApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['grades'] });
      toast.success('Nota atualizada com sucesso!');
    },
  });

  const bulkSaveMutation = useMutation({
    mutationFn: async (gradesToSave) => {
      const promises = gradesToSave.map(grade => {
        if (grade.id) {
          return GradeApi.update(grade.id, grade);
        } else {
          return GradeApi.create(grade);
        }
      });
      return Promise.all(promises);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['grades'] });
      setGradesData({});
      toast.success('Notas salvas com sucesso!');
    },
  });

  const classStudents = students.filter(s => s.current_class_id === selectedClass);

  const handleGradeChange = (studentId, value) => {
    if (!canWriteGrades) return;
    setGradesData(prev => ({
      ...prev,
      [studentId]: parseFloat(value) || 0,
    }));
  };

  const handleSaveAll = () => {
    if (!canWriteGrades) return;
    const gradesToSave = Object.entries(gradesData).map(([studentId, score]) => {
      const existingGrade = grades.find(g => g.student_id === studentId);
      return {
        ...(existingGrade && { id: existingGrade.id }),
        student_id: studentId,
        class_id: selectedClass,
        subject_id: selectedSubject,
        bimester: Number(selectedBimester),
        year: new Date().getFullYear(),
        score,
        evaluation_type: 'prova',
        evaluation_name: `${selectedBimester}º Bimestre`,
        status: 'lancada',
      };
    });
    bulkSaveMutation.mutate(gradesToSave);
  };

  const getGradeForStudent = (studentId) => {
    if (gradesData[studentId] !== undefined) {
      return gradesData[studentId];
    }
    const grade = grades.find(g => g.student_id === studentId);
    return grade?.score || '';
  };

  const getGradeColor = (score) => {
    if (score === '' || score === undefined) return '';
    if (score >= 7) return 'text-emerald-600 bg-emerald-50';
    if (score >= 5) return 'text-amber-600 bg-amber-50';
    return 'text-rose-600 bg-rose-50';
  };

  return (
    <div className="space-y-6">
      <PageHeader
          backTo="/Dashboard"
          backLabel="Dashboard"
        title="Lançamento de Notas"
        subtitle={canWriteGrades ? "Gerencie as notas dos alunos por turma e disciplina" : "Visualização de notas por turma e disciplina"}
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
                      {cls.name} - {cls.year}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Disciplina</Label>
              <Select value={selectedSubject} onValueChange={setSelectedSubject}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione a disciplina" />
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
            <div>
              <Label>Bimestre</Label>
              <Select value={selectedBimester} onValueChange={setSelectedBimester}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione o bimestre" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">1º Bimestre</SelectItem>
                  <SelectItem value="2">2º Bimestre</SelectItem>
                  <SelectItem value="3">3º Bimestre</SelectItem>
                  <SelectItem value="4">4º Bimestre</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-end">
              {canWriteGrades && (
                <Button 
                  onClick={handleSaveAll}
                  disabled={Object.keys(gradesData).length === 0 || bulkSaveMutation.isPending}
                  className="w-full bg-indigo-600 hover:bg-indigo-700"
                >
                  {bulkSaveMutation.isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                  Salvar Notas
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Grades Table */}
      {selectedClass && selectedSubject ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">
              {classes.find(c => c.id === selectedClass)?.name} - {subjects.find(s => s.id === selectedSubject)?.name}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex items-center justify-center h-32">
                <Loader2 className="w-6 h-6 animate-spin text-indigo-600" />
              </div>
            ) : classStudents.length === 0 ? (
              <div className="text-center py-8 text-slate-500">
                Nenhum aluno encontrado nesta turma
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nº</TableHead>
                    <TableHead>Aluno</TableHead>
                    <TableHead>Matrícula</TableHead>
                    <TableHead className="w-32">Nota</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {classStudents.map((student, index) => {
                    const currentGrade = getGradeForStudent(student.id);
                    return (
                      <TableRow key={student.id}>
                        <TableCell className="font-medium">{index + 1}</TableCell>
                        <TableCell>{student.full_name}</TableCell>
                        <TableCell className="text-slate-500">
                          {student.registration_number || '-'}
                        </TableCell>
                        <TableCell>
                          <Input
                            type="number"
                            min="0"
                            max="10"
                            step="0.1"
                            value={currentGrade}
                            onChange={(e) => handleGradeChange(student.id, e.target.value)}
                            className={`w-20 text-center ${getGradeColor(currentGrade)}`}
                            disabled={!canWriteGrades}
                            readOnly={!canWriteGrades}
                          />
                        </TableCell>
                        <TableCell>
                          {currentGrade !== '' && (
                            <Badge 
                              variant="outline" 
                              className={
                                currentGrade >= 7 
                                  ? 'bg-emerald-100 text-emerald-700 border-emerald-200' 
                                  : currentGrade >= 5 
                                    ? 'bg-amber-100 text-amber-700 border-amber-200'
                                    : 'bg-rose-100 text-rose-700 border-rose-200'
                              }
                            >
                              {currentGrade >= 7 ? 'Aprovado' : currentGrade >= 5 ? 'Recuperação' : 'Reprovado'}
                            </Badge>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="py-12">
            <div className="text-center text-slate-500">
              <Filter className="w-12 h-12 mx-auto mb-4 text-slate-300" />
              <p>Selecione uma turma e disciplina para lançar as notas</p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}