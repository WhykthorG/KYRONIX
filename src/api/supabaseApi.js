import { supabase } from '@/lib/supabase';

function parseSort(sort) {
  if (!sort) return { column: 'created_at', ascending: false };
  if (sort.startsWith('-')) return { column: sort.slice(1), ascending: false };
  return { column: sort, ascending: true };
}

export function createEntityApi(tableName) {
  return {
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

    async get(id) {
      const { data, error } = await supabase
        .from(tableName)
        .select('*')
        .eq('id', id)
        .single();
      if (error) throw error;
      return data;
    },

    async create(payload) {
      const { data, error } = await supabase
        .from(tableName)
        .insert(payload)
        .select()
        .single();
      if (error) throw error;
      return data;
    },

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

    async upsert(payload, { onConflict = 'id' } = {}) {
      const { data, error } = await supabase
        .from(tableName)
        .upsert(payload, { onConflict })
        .select();
      if (error) throw error;
      return Array.isArray(data) ? data[0] ?? null : data;
    },

    async delete(id) {
      const { error } = await supabase
        .from(tableName)
        .delete()
        .eq('id', id);
      if (error) throw error;
      return { success: true };
    },

    async filter(filters = {}, sortOrOptions = '-created_at', limit = 100) {
      let sort;
      let page;
      let perPage;

      if (typeof sortOrOptions === 'object' && sortOrOptions !== null) {
        ({ sort = '-created_at', page, perPage } = sortOrOptions);
      } else {
        sort = sortOrOptions;
      }

      const { column, ascending } = parseSort(sort);

      if (page && perPage) {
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

export const StudentApi = createEntityApi('students');
export const TeacherApi = createEntityApi('teachers');
export const ClassApi = createEntityApi('classes');
export const SubjectApi = createEntityApi('subjects');
export const AttendanceApi = createEntityApi('attendance');
export const GradeApi = createEntityApi('grades');
export const AssignmentApi = createEntityApi('assignments');
export const SubmissionApi = createEntityApi('submissions');
export const MessageApi = createEntityApi('messages');
export const EventApi = createEntityApi('events');
export const ScheduleApi = createEntityApi('schedules');
export const DiaryApi = createEntityApi('class_diary');
export const LessonPlanApi = createEntityApi('lesson_plans');
export const LibraryItemApi = createEntityApi('library_items');
export const LibraryLoanApi = createEntityApi('library_loans');
export const GoalApi = createEntityApi('goals');
export const GoalTaskApi = createEntityApi('goal_tasks');
export const OccurrenceApi = createEntityApi('occurrences');
export const UserProfileApi = createEntityApi('user_profiles');
export const GuardianStudentLinkApi = createEntityApi('guardian_student_links');
export const TeacherCalendarApi = createEntityApi('teacher_calendar_events');
export const AppSettingsApi = createEntityApi('app_settings');
export const HomeworkApi = createEntityApi('homework');
export const HomeworkCompletionApi = createEntityApi('homework_completions');
export const DirectMessageApi = createEntityApi('direct_messages');

export const base44 = {
  entities: {
    Student: StudentApi,
    Teacher: TeacherApi,
    Class: ClassApi,
    Subject: SubjectApi,
    Attendance: AttendanceApi,
    Grade: GradeApi,
    Assignment: AssignmentApi,
    Submission: SubmissionApi,
    Message: MessageApi,
    Event: EventApi,
    Schedule: ScheduleApi,
    ClassDiary: DiaryApi,
    LessonPlan: LessonPlanApi,
    LibraryItem: LibraryItemApi,
    LibraryLoan: LibraryLoanApi,
    Goal: GoalApi,
    GoalTask: GoalTaskApi,
    Occurrence: OccurrenceApi,
    UserProfile: UserProfileApi,
    GuardianStudentLink: GuardianStudentLinkApi,
    TeacherCalendarEvent: TeacherCalendarApi,
    AppSettings: AppSettingsApi,
    Homework: HomeworkApi,
    HomeworkCompletion: HomeworkCompletionApi,
    DirectMessage: DirectMessageApi,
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
