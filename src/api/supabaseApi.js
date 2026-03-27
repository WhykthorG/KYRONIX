/**
 * supabaseApi.js
 *
 * Generic CRUD helpers that replicate the base44.entities.X pattern.
 * Usage:
 *   import { createEntityApi } from '@/api/supabaseApi';
 *   const StudentApi = createEntityApi('students');
 *   StudentApi.list()                    → select * order by created_at desc
 *   StudentApi.list('-created_at', 50)   → select * order by created_at desc limit 50
 *   StudentApi.get(id)                   → select * where id = id
 *   StudentApi.create(data)              → insert
 *   StudentApi.update(id, data)          → update where id = id
 *   StudentApi.delete(id)                → delete where id = id
 *   StudentApi.filter({ field: value })  → select * where field = value
 */
import { supabase } from '@/lib/supabase';

/**
 * Parse a base44-style sort string like '-created_at' into
 * Supabase's { column, ascending } format.
 */
function parseSort(sort) {
  if (!sort) return { column: 'created_at', ascending: false };
  if (sort.startsWith('-')) return { column: sort.slice(1), ascending: false };
  return { column: sort, ascending: true };
}

export function createEntityApi(tableName) {
  return {
    /**
     * List rows with server-side pagination.
     * Backward-compatible: list() still works, but now defaults to 100.
     * For paginated UI, use listPaginated().
     */
    async list(sort = '-created_at', limit = 100) {
      const { column, ascending } = parseSort(sort);
      const { data, error } = await supabase
        .from(tableName)
        .select('*')
        .order(column, { ascending })
        .limit(limit);
      if (error) throw error;
      return data ?? [];
    },

    /**
     * Paginated list with total count.
     * @param {Object} options
     * @param {string}  options.sort    - Column sort, prefix '-' for DESC
     * @param {number}  options.page    - Page number (1-based, default 1)
     * @param {number}  options.perPage - Items per page (default 50)
     * @returns {{ data: any[], count: number, page: number, totalPages: number }}
     */
    async listPaginated({ sort = '-created_at', page = 1, perPage = 50 } = {}) {
      const { column, ascending } = parseSort(sort);
      const from = (page - 1) * perPage;
      const to = from + perPage - 1;

      const { data, error, count } = await supabase
        .from(tableName)
        .select('*', { count: 'exact' })
        .order(column, { ascending })
        .range(from, to);

      if (error) throw error;
      return {
        data: data ?? [],
        count: count ?? 0,
        page,
        totalPages: Math.ceil((count ?? 0) / perPage),
      };
    },

    /** Fetch a single row by primary key */
    async get(id) {
      const { data, error } = await supabase
        .from(tableName)
        .select('*')
        .eq('id', id)
        .single();
      if (error) throw error;
      return data;
    },

    /** Insert a new row */
    async create(payload) {
      const { data, error } = await supabase
        .from(tableName)
        .insert(payload)
        .select()
        .single();
      if (error) throw error;
      return data;
    },

    /** Update an existing row by id */
    async update(id, payload) {
      const { data, error } = await supabase
        .from(tableName)
        .update(payload)
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },

    /** Delete a row by id */
    async delete(id) {
      const { error } = await supabase
        .from(tableName)
        .delete()
        .eq('id', id);
      if (error) throw error;
      return { success: true };
    },

    /**
     * Filter rows by field:value pairs.
     * Supports pagination via options.page / options.perPage.
     */
    async filter(filters = {}, sortOrOptions = '-created_at', limit = 100) {
      // Backward-compatible: filter(filters, sort, limit)
      // New signature:       filter(filters, { sort, page, perPage })
      let sort, page, perPage;
      if (typeof sortOrOptions === 'object' && sortOrOptions !== null) {
        ({ sort = '-created_at', page, perPage } = sortOrOptions);
      } else {
        sort = sortOrOptions;
      }

      const { column, ascending } = parseSort(sort);

      if (page && perPage) {
        // Paginated mode
        const from = (page - 1) * perPage;
        const to = from + perPage - 1;

        let query = supabase
          .from(tableName)
          .select('*', { count: 'exact' })
          .order(column, { ascending })
          .range(from, to);

        for (const [field, value] of Object.entries(filters)) {
          if (value !== undefined && value !== null) {
            query = query.eq(field, value);
          }
        }

        const { data, error, count } = await query;
        if (error) throw error;
        return {
          data: data ?? [],
          count: count ?? 0,
          page,
          totalPages: Math.ceil((count ?? 0) / perPage),
        };
      }

      // Legacy mode (returns array directly)
      let query = supabase
        .from(tableName)
        .select('*')
        .order(column, { ascending })
        .limit(limit);

      for (const [field, value] of Object.entries(filters)) {
        if (value !== undefined && value !== null) {
          query = query.eq(field, value);
        }
      }

      const { data, error } = await query;
      if (error) throw error;
      return data ?? [];
    },

    /**
     * Bulk insert an array of rows.
     * Returns the inserted rows.
     */
    async bulkCreate(rows) {
      if (!rows?.length) return [];
      const { data, error } = await supabase
        .from(tableName)
        .insert(rows)
        .select();
      if (error) throw error;
      return data ?? [];
    },
  };
}


/* ── Pre-built entity APIs ───────────────────────────────────────── */
export const StudentApi        = createEntityApi('students');
export const TeacherApi        = createEntityApi('teachers');
export const ClassApi          = createEntityApi('classes');
export const SubjectApi        = createEntityApi('subjects');
export const AttendanceApi     = createEntityApi('attendance');
export const GradeApi          = createEntityApi('grades');
export const AssignmentApi     = createEntityApi('assignments');
export const SubmissionApi     = createEntityApi('submissions');
export const MessageApi        = createEntityApi('messages');
export const EventApi          = createEntityApi('events');
export const ScheduleApi       = createEntityApi('schedules');
export const DiaryApi          = createEntityApi('class_diary');
export const LessonPlanApi     = createEntityApi('lesson_plans');
export const LibraryItemApi    = createEntityApi('library_items');
export const LibraryLoanApi    = createEntityApi('library_loans');
export const GoalApi           = createEntityApi('goals');
export const GoalTaskApi       = createEntityApi('goal_tasks');
export const OccurrenceApi     = createEntityApi('occurrences');
export const PaymentApi        = createEntityApi('payments');
export const UserProfileApi    = createEntityApi('user_profiles');
export const TeacherCalendarApi = createEntityApi('teacher_calendar_events');

/**
 * Drop-in replacement for the old base44 object referenced throughout the
 * codebase as:  base44.entities.Student.list() / .create() / etc.
 *              base44.auth.me()
 */
export const HomeworkApi           = createEntityApi('homework');
export const HomeworkCompletionApi = createEntityApi('homework_completions');
export const DirectMessageApi      = createEntityApi('direct_messages');

export const base44 = {
  entities: {
    Student:             StudentApi,
    Teacher:             TeacherApi,
    Class:               ClassApi,
    Subject:             SubjectApi,
    Attendance:          AttendanceApi,
    Grade:               GradeApi,
    Assignment:          AssignmentApi,
    Submission:          SubmissionApi,
    Message:             MessageApi,
    Event:               EventApi,
    Schedule:            ScheduleApi,
    ClassDiary:          DiaryApi,
    LessonPlan:          LessonPlanApi,
    LibraryItem:         LibraryItemApi,
    LibraryLoan:         LibraryLoanApi,
    Goal:                GoalApi,
    GoalTask:            GoalTaskApi,
    Occurrence:          OccurrenceApi,
    Payment:             PaymentApi,
    UserProfile:         UserProfileApi,
    TeacherCalendarEvent: TeacherCalendarApi,
    Homework:            HomeworkApi,
    HomeworkCompletion:  HomeworkCompletionApi,
    DirectMessage:       DirectMessageApi,
  },
  auth: {
    async me() {
      const { data: { user }, error } = await supabase.auth.getUser();
      if (error || !user) throw error ?? new Error('Not authenticated');
      return { email: user.email, id: user.id, ...user.user_metadata };
    },
    logout(redirectUrl) {
      supabase.auth.signOut().then(() => {
        if (redirectUrl) window.location.href = redirectUrl;
      });
    },
    redirectToLogin() {
      window.location.href = '/login';
    },
  },
};

export default base44;
