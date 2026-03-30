import { lazy } from 'react';

/**
 * appRegistry.js — Lazy-loaded page component registry.
 *
 * Each entry maps a page key (used in ALL_APPS) to a React.lazy component.
 * The chunk for each page is only downloaded when the user first opens it.
 *
 * This REPLACES the old iframe-based rendering that created a full SPA
 * instance per window.
 */
const appRegistry = {
  Dashboard:        lazy(() => import('@/pages/Dashboard')),
  Desktop:          lazy(() => import('@/pages/Desktop')),
  Students:         lazy(() => import('@/pages/Students')),
  Teachers:         lazy(() => import('@/pages/Teachers')),
  Classes:          lazy(() => import('@/pages/Classes')),
  Subjects:         lazy(() => import('@/pages/Subjects')),
  Grades:           lazy(() => import('@/pages/Grades')),
  Attendance:       lazy(() => import('@/pages/Attendance')),
  Assignments:      lazy(() => import('@/pages/Assignments')),
  SchoolCalendar:   lazy(() => import('@/pages/SchoolCalendar')),
  TeacherCalendar:  lazy(() => import('@/pages/TeacherCalendar')),
  Messages:         lazy(() => import('@/pages/Messages')),
  LibraryPage:      lazy(() => import('@/pages/LibraryPage')),
  Reports:          lazy(() => import('@/pages/Reports')),
  Diary:            lazy(() => import('@/pages/Diary')),
  StudentGoals:     lazy(() => import('@/pages/StudentGoals')),
  StudentEnrollment: lazy(() => import('@/pages/StudentEnrollment')),
  TeacherPortal:    lazy(() => import('@/pages/TeacherPortal')),
  AcademicRecord:   lazy(() => import('@/pages/AcademicRecord')),
  TeacherHomework:  lazy(() => import('@/pages/TeacherHomework')),
  StudentHomework:  lazy(() => import('@/pages/StudentHomework')),
  Registration:     lazy(() => import('@/pages/Registration')),
  UserManagement:   lazy(() => import('@/pages/UserManagement')),
  SettingsPage:     lazy(() => import('@/pages/SettingsPage')),
};

export default appRegistry;
