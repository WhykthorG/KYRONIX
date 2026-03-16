import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { GraduationCap, ClipboardList } from 'lucide-react';

export default function RecentActivity({ students = [], grades = [] }) {
  // Build activity list from real data
  const activities = [];

  // Recent students enrolled
  students
    .filter(s => s.enrollment_date)
    .sort((a, b) => new Date(b.enrollment_date) - new Date(a.enrollment_date))
    .slice(0, 3)
    .forEach(s => {
      activities.push({
        id: `s-${s.id}`,
        type: 'matricula',
        title: 'Aluno matriculado',
        description: `${s.full_name}${s.current_grade ? ` - ${s.current_grade}` : ''}`,
        time: s.enrollment_date,
      });
    });

  // Recent grades launched
  grades
    .filter(g => g.evaluation_date)
    .sort((a, b) => new Date(b.evaluation_date) - new Date(a.evaluation_date))
    .slice(0, 3)
    .forEach(g => {
      activities.push({
        id: `g-${g.id}`,
        type: 'nota',
        title: 'Nota lançada',
        description: `${g.evaluation_name || 'Avaliação'} - Nota: ${g.score ?? '-'}`,
        time: g.evaluation_date,
      });
    });

  // Sort all activities by time desc and take top 5
  activities.sort((a, b) => new Date(b.time) - new Date(a.time));
  const display = activities.slice(0, 5);

  const colorMap = {
    matricula: 'bg-emerald-100 text-emerald-700',
    nota: 'bg-blue-100 text-blue-700',
  };

  const IconMap = {
    matricula: GraduationCap,
    nota: ClipboardList,
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg font-semibold">Atividades Recentes</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {display.length === 0 ? (
          <p className="text-sm text-slate-400 text-center py-6">Nenhuma atividade recente</p>
        ) : (
          display.map((activity) => {
            const Icon = IconMap[activity.type] || GraduationCap;
            return (
              <div key={activity.id} className="flex items-start gap-4">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${colorMap[activity.type] || 'bg-slate-100 text-slate-700'}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-900">{activity.title}</p>
                  <p className="text-sm text-slate-500 truncate">{activity.description}</p>
                </div>
                <span className="text-xs text-slate-400 whitespace-nowrap">
                  {format(new Date(activity.time), "dd/MM", { locale: ptBR })}
                </span>
              </div>
            );
          })
        )}
      </CardContent>
    </Card>
  );
}