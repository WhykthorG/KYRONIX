import { ATTENDANCE_STATUSES, mapAttendanceRecordsByStudent, normalizeAttendanceStatus } from './attendance.js';
import {
  buildStudentReportCardRows,
  GRADE_STATUS_ALIASES,
  GRADE_STATUSES,
  normalizeGradeSlot,
} from './grades.js';

export const DEFAULT_PDF_LAYOUT_OPTIONS = Object.freeze({
  headerTitle: 'EduGest',
  headerSubtitle: 'Relatorios escolares',
  footerLeft: 'Gerado automaticamente pelo EduGest',
  footerRight: '',
});

export function normalizePdfLayoutOptions(options = {}) {
  return {
    headerTitle: String(options.headerTitle ?? DEFAULT_PDF_LAYOUT_OPTIONS.headerTitle).trim() || DEFAULT_PDF_LAYOUT_OPTIONS.headerTitle,
    headerSubtitle: String(options.headerSubtitle ?? DEFAULT_PDF_LAYOUT_OPTIONS.headerSubtitle).trim() || DEFAULT_PDF_LAYOUT_OPTIONS.headerSubtitle,
    footerLeft: String(options.footerLeft ?? DEFAULT_PDF_LAYOUT_OPTIONS.footerLeft).trim() || DEFAULT_PDF_LAYOUT_OPTIONS.footerLeft,
    footerRight: String(options.footerRight ?? DEFAULT_PDF_LAYOUT_OPTIONS.footerRight).trim(),
  };
}

export function getAttendanceStatusLabel(status) {
  switch (normalizeAttendanceStatus(status)) {
    case ATTENDANCE_STATUSES.ABSENT:
      return 'Ausente';
    case ATTENDANCE_STATUSES.JUSTIFIED:
      return 'Justificado';
    case ATTENDANCE_STATUSES.LATE:
      return 'Atrasado';
    case ATTENDANCE_STATUSES.PRESENT:
      return 'Presente';
    default:
      return 'Nao registrado';
  }
}

export function buildAttendanceSummary(attendance = []) {
  const statuses = attendance.map((item) => normalizeAttendanceStatus(item?.status));
  const total = statuses.length;
  const present = statuses.filter((status) => [ATTENDANCE_STATUSES.PRESENT, ATTENDANCE_STATUSES.LATE].includes(status)).length;
  const absent = statuses.filter((status) => status === ATTENDANCE_STATUSES.ABSENT).length;
  const justified = statuses.filter((status) => status === ATTENDANCE_STATUSES.JUSTIFIED).length;
  const late = statuses.filter((status) => status === ATTENDANCE_STATUSES.LATE).length;

  return {
    total,
    present,
    absent,
    justified,
    late,
    rate: total > 0 ? Math.round((present / total) * 100) : 0,
  };
}

export function buildStudentReportCardPdfModel({
  student,
  grades = [],
  attendance = [],
  subjects = [],
  className = '',
}) {
  const rows = buildStudentReportCardRows({
    grades,
    studentId: student?.id,
    subjects,
  }).map((row) => ({
    subjectName: row.subjectName,
    b1: row.b1 === null ? '-' : Number(row.b1).toFixed(1),
    b2: row.b2 === null ? '-' : Number(row.b2).toFixed(1),
    b3: row.b3 === null ? '-' : Number(row.b3).toFixed(1),
    b4: row.b4 === null ? '-' : Number(row.b4).toFixed(1),
    average: row.annualAverage === null ? '-' : Number(row.annualAverage).toFixed(1),
    situation:
      row.situation === 'aprovado' ? 'Aprovado'
      : row.situation === 'recuperacao' ? 'Recuperacao'
      : row.situation === 'reprovado' ? 'Reprovado'
      : 'Em lancamento',
  }));

  const rowsWithAverage = rows.filter((row) => row.average !== '-');
  const overallAverage = rowsWithAverage.length > 0
    ? (
      rowsWithAverage.reduce((sum, row) => sum + Number(row.average), 0)
      / rowsWithAverage.length
    ).toFixed(1)
    : '-';

  return {
    studentName: student?.full_name || 'Aluno',
    registrationNumber: student?.registration_number || '-',
    className: className || '-',
    overallAverage,
    attendanceSummary: buildAttendanceSummary(attendance),
    rows,
  };
}

export function buildAttendanceListRows({ students = [], attendanceRecords = [] }) {
  const recordsByStudent = mapAttendanceRecordsByStudent(attendanceRecords);

  return students.map((student, index) => {
    const record = recordsByStudent[student.id];
    const status = record?.status || null;

    return {
      index: index + 1,
      studentName: student.full_name || 'Aluno',
      registrationNumber: student.registration_number || '-',
      status: status || 'nao_registrado',
      statusLabel: record ? getAttendanceStatusLabel(status) : 'Nao registrado',
    };
  });
}

export function sanitizePdfFilename(value, fallback = 'relatorio') {
  const normalized = String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

  return normalized || fallback;
}

function formatDateOnly(value) {
  if (!value) return null;

  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return new Date(`${value}T12:00:00`);
  }

  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function getMonthDateRange(monthKey) {
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(String(monthKey || ''))) {
    return null;
  }

  const start = new Date(`${monthKey}-01T00:00:00`);
  const end = new Date(start);
  end.setMonth(end.getMonth() + 1);
  return { start, end };
}

function isDateWithinMonth(value, monthKey) {
  const range = getMonthDateRange(monthKey);
  const date = formatDateOnly(value);
  if (!range || !date) return false;
  return date >= range.start && date < range.end;
}

function formatMonthLabel(monthKey) {
  const range = getMonthDateRange(monthKey);
  if (!range) return String(monthKey || '');

  const formatted = new Intl.DateTimeFormat('pt-BR', {
    month: 'long',
    year: 'numeric',
  }).format(range.start);

  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}

function formatDisplayDate(value) {
  const parsed = formatDateOnly(value);
  if (!parsed) return '-';
  return parsed.toLocaleDateString('pt-BR');
}

function formatNumericValue(value, digits = 1) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed.toFixed(digits) : '-';
}

function getGradeStatusLabel(status) {
  const normalized = GRADE_STATUS_ALIASES[status] ?? status;

  switch (normalized) {
    case GRADE_STATUSES.PUBLISHED:
      return 'Publicado';
    case GRADE_STATUSES.REVIEWED:
      return 'Revisado';
    default:
      return 'Rascunho';
  }
}

function getOccurrenceSeverityLabel(severity) {
  switch (String(severity || '').toLowerCase()) {
    case 'leve':
      return 'Leve';
    case 'moderada':
      return 'Moderada';
    case 'grave':
      return 'Grave';
    case 'critica':
      return 'Critica';
    default:
      return 'Nao informada';
  }
}

function getOccurrenceStatusLabel(status) {
  switch (String(status || '').toLowerCase()) {
    case 'aberta':
      return 'Aberta';
    case 'em_acompanhamento':
      return 'Em acompanhamento';
    case 'resolvida':
      return 'Resolvida';
    case 'arquivada':
      return 'Arquivada';
    default:
      return 'Nao informado';
  }
}

function getOccurrenceTypeLabel(type) {
  switch (String(type || '').toLowerCase()) {
    case 'disciplinar':
      return 'Disciplinar';
    case 'comportamental':
      return 'Comportamental';
    case 'observacao':
      return 'Observacao';
    case 'elogio':
      return 'Elogio';
    default:
      return type || 'Outro';
  }
}

export function buildGuardianMonthlyStudentReportPdfModel({
  student,
  month,
  classRecord = null,
  grades = [],
  attendance = [],
  occurrences = [],
  subjects = [],
}) {
  const subjectNameById = Object.fromEntries(
    (subjects || []).map((subject) => [subject.id, subject.name || 'Disciplina'])
  );

  const monthGrades = (grades || [])
    .filter((grade) => isDateWithinMonth(grade?.evaluation_date || grade?.created_at, month))
    .sort((left, right) => {
      const leftTime = formatDateOnly(left?.evaluation_date || left?.created_at)?.getTime() || 0;
      const rightTime = formatDateOnly(right?.evaluation_date || right?.created_at)?.getTime() || 0;
      return leftTime - rightTime;
    });

  const monthAttendance = (attendance || [])
    .filter((record) => isDateWithinMonth(record?.date, month))
    .sort((left, right) => {
      const leftTime = formatDateOnly(left?.date)?.getTime() || 0;
      const rightTime = formatDateOnly(right?.date)?.getTime() || 0;
      return leftTime - rightTime;
    });

  const monthOccurrences = (occurrences || [])
    .filter((occurrence) => isDateWithinMonth(occurrence?.date || occurrence?.created_at, month))
    .sort((left, right) => {
      const leftTime = formatDateOnly(left?.date || left?.created_at)?.getTime() || 0;
      const rightTime = formatDateOnly(right?.date || right?.created_at)?.getTime() || 0;
      return leftTime - rightTime;
    });

  const monthGradeValues = monthGrades
    .map((grade) => Number(grade?.score))
    .filter((score) => Number.isFinite(score));

  const attendanceSummary = buildAttendanceSummary(monthAttendance);
  const attendanceIssueRows = monthAttendance
    .filter((record) => normalizeAttendanceStatus(record?.status) !== ATTENDANCE_STATUSES.PRESENT)
    .map((record) => ({
      date: formatDisplayDate(record?.date),
      subjectName: subjectNameById[record?.subject_id] || 'Registro geral',
      statusLabel: getAttendanceStatusLabel(record?.status),
      justification: String(record?.justification || record?.notes || '-'),
    }));

  const occurrenceRows = monthOccurrences.map((occurrence) => ({
    date: formatDisplayDate(occurrence?.date || occurrence?.created_at),
    typeLabel: getOccurrenceTypeLabel(occurrence?.type),
    severityLabel: getOccurrenceSeverityLabel(occurrence?.severity),
    title: String(occurrence?.title || 'Ocorrencia'),
    statusLabel: getOccurrenceStatusLabel(occurrence?.status),
  }));

  const gradeRows = monthGrades.map((grade) => {
    const resolvedSubjectName = subjectNameById[grade?.subject_id] || 'Disciplina';
    const slot = normalizeGradeSlot(grade);
    const resolvedEvaluationName = grade?.evaluation_name || grade?.title || (slot ? String(slot).replace('_', ' ') : 'Avaliacao');

    return {
      date: formatDisplayDate(grade?.evaluation_date || grade?.created_at),
      subjectName: resolvedSubjectName,
      evaluationName: resolvedEvaluationName,
      bimesterLabel: grade?.bimester ? `${grade.bimester}B` : '-',
      scoreLabel: grade?.score === null || grade?.score === undefined
        ? '-'
        : `${formatNumericValue(grade.score)}${grade?.max_score ? ` / ${formatNumericValue(grade.max_score)}` : ''}`,
      statusLabel: getGradeStatusLabel(grade?.status),
    };
  });

  return {
    studentName: student?.full_name || 'Aluno',
    registrationNumber: student?.registration_number || '-',
    className: classRecord?.name
      ? `${classRecord.name}${classRecord?.year ? ` - ${classRecord.year}` : ''}`
      : 'Turma nao vinculada',
    monthLabel: formatMonthLabel(month),
    monthKey: month,
    gradeSummary: {
      total: monthGrades.length,
      average: monthGradeValues.length > 0
        ? (monthGradeValues.reduce((sum, score) => sum + score, 0) / monthGradeValues.length).toFixed(1)
        : '-',
      highest: monthGradeValues.length > 0 ? Math.max(...monthGradeValues).toFixed(1) : '-',
      lowest: monthGradeValues.length > 0 ? Math.min(...monthGradeValues).toFixed(1) : '-',
    },
    attendanceSummary,
    occurrenceSummary: {
      total: monthOccurrences.length,
      open: monthOccurrences.filter((occurrence) => occurrence?.status === 'aberta').length,
      resolved: monthOccurrences.filter((occurrence) => occurrence?.status === 'resolvida').length,
      critical: monthOccurrences.filter((occurrence) => occurrence?.severity === 'critica').length,
    },
    gradeRows,
    attendanceRows: attendanceIssueRows,
    occurrenceRows,
  };
}
