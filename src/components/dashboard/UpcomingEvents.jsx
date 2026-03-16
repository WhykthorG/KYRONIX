import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar, Clock, MapPin } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export default function UpcomingEvents({ events = [] }) {
  const getEventColor = (type) => {
    const colors = {
      aula: "bg-blue-100 text-blue-700 border-blue-200",
      prova: "bg-red-100 text-red-700 border-red-200",
      reuniao: "bg-purple-100 text-purple-700 border-purple-200",
      evento: "bg-emerald-100 text-emerald-700 border-emerald-200",
      feriado: "bg-amber-100 text-amber-700 border-amber-200",
    };
    return colors[type] || "bg-slate-100 text-slate-700 border-slate-200";
  };

  const defaultEvents = [
    { id: 1, title: 'Reunião de Pais', type: 'reuniao', start_date: new Date(Date.now() + 86400000), location: 'Auditório' },
    { id: 2, title: 'Prova de Matemática - 9º Ano', type: 'prova', start_date: new Date(Date.now() + 172800000), location: 'Sala 10' },
    { id: 3, title: 'Feira de Ciências', type: 'evento', start_date: new Date(Date.now() + 432000000), location: 'Pátio' },
    { id: 4, title: 'Conselho de Classe', type: 'reuniao', start_date: new Date(Date.now() + 604800000), location: 'Sala dos Professores' },
  ];

  const displayEvents = events.length > 0 ? events : defaultEvents;

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-lg font-semibold">Próximos Eventos</CardTitle>
        <Calendar className="w-5 h-5 text-slate-400" />
      </CardHeader>
      <CardContent className="space-y-4">
        {displayEvents.slice(0, 4).map((event) => (
          <div key={event.id} className="p-4 rounded-xl bg-slate-50 hover:bg-slate-100 transition-colors">
            <div className="flex items-start justify-between mb-2">
              <h4 className="font-medium text-slate-900">{event.title}</h4>
              <Badge variant="outline" className={getEventColor(event.type)}>
                {event.type}
              </Badge>
            </div>
            <div className="flex items-center gap-4 text-sm text-slate-500">
              <div className="flex items-center gap-1">
                <Clock className="w-4 h-4" />
                <span>{format(new Date(event.start_date), "dd/MM 'às' HH:mm", { locale: ptBR })}</span>
              </div>
              {event.location && (
                <div className="flex items-center gap-1">
                  <MapPin className="w-4 h-4" />
                  <span>{event.location}</span>
                </div>
              )}
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}