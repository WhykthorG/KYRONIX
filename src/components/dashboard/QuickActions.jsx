import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  UserPlus, FileText, MessageSquare, Calendar,
  ClipboardList, BookOpen, Clock
} from 'lucide-react';
import { cn } from "@/lib/utils";

const actions = [
  { name: 'Novo Aluno', icon: UserPlus, page: 'Registration?mode=matricula', color: 'bg-indigo-500' },
  { name: 'Lançar Notas', icon: ClipboardList, page: 'Grades', color: 'bg-emerald-500' },
  { name: 'Frequência', icon: Clock, page: 'Attendance', color: 'bg-blue-500' },
  { name: 'Nova Atividade', icon: FileText, page: 'Assignments', color: 'bg-purple-500' },
  { name: 'Comunicado', icon: MessageSquare, page: 'Messages', color: 'bg-amber-500' },
  { name: 'Biblioteca', icon: BookOpen, page: 'LibraryPage', color: 'bg-cyan-500' },
  { name: 'Calendário', icon: Calendar, page: 'SchoolCalendar', color: 'bg-orange-500' },
];

export default function QuickActions() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg font-semibold">Ações Rápidas</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-4 gap-3">
          {actions.map((action) => (
            <Link
              key={action.name}
              to={createPageUrl(action.page)}
              className="flex flex-col items-center gap-2 p-3 rounded-xl hover:bg-slate-50 transition-colors group"
            >
              <div className={cn(
                "w-12 h-12 rounded-xl flex items-center justify-center text-white transition-transform group-hover:scale-110",
                action.color
              )}>
                <action.icon className="w-6 h-6" />
              </div>
              <span className="text-xs font-medium text-slate-600 text-center">{action.name}</span>
            </Link>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}