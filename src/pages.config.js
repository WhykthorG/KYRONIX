/**
 * pages.config.js - Page routing configuration
 * 
 * This file is AUTO-GENERATED. Do not add imports or modify PAGES manually.
 * Pages are auto-registered when you create files in the ./pages/ folder.
 * 
 * THE ONLY EDITABLE VALUE: mainPage
 * This controls which page is the landing page (shown when users visit the app).
 * 
 * Example file structure:
 * 
 *   import HomePage from './pages/HomePage';
 *   import Dashboard from './pages/Dashboard';
 *   import Settings from './pages/Settings';
 *   
 *   export const PAGES = {
 *       "HomePage": HomePage,
 *       "Dashboard": Dashboard,
 *       "Settings": Settings,
 *   }
 *   
 *   export const pagesConfig = {
 *       mainPage: "HomePage",
 *       Pages: PAGES,
 *   };
 * 
 * Example with Layout (wraps all pages):
 *
 *   import Home from './pages/Home';
 *   import Settings from './pages/Settings';
 *   import __Layout from './Layout.jsx';
 *
 *   export const PAGES = {
 *       "Home": Home,
 *       "Settings": Settings,
 *   }
 *
 *   export const pagesConfig = {
 *       mainPage: "Home",
 *       Pages: PAGES,
 *       Layout: __Layout,
 *   };
 *
 * To change the main page from HomePage to Dashboard, use find_replace:
 *   Old: mainPage: "HomePage",
 *   New: mainPage: "Dashboard",
 *
 * The mainPage value must match a key in the PAGES object exactly.
 */
import Assignments from './pages/Assignments';
import Attendance from './pages/Attendance';
import Classes from './pages/Classes';
import Dashboard from './pages/Dashboard';
import Diary from './pages/Diary';
import Grades from './pages/Grades';
import LibraryPage from './pages/LibraryPage';
import Messages from './pages/Messages';
import Registration from './pages/Registration';
import Reports from './pages/Reports';
import SchoolCalendar from './pages/SchoolCalendar';
import SettingsPage from './pages/SettingsPage';
import StudentEnrollment from './pages/StudentEnrollment';
import StudentGoals from './pages/StudentGoals';
import Students from './pages/Students';
import Subjects from './pages/Subjects';
import TeacherCalendar from './pages/TeacherCalendar';
import TeacherPortal from './pages/TeacherPortal';
import Teachers from './pages/Teachers';
import UserManagement from './pages/UserManagement';
import AcademicRecord from './pages/AcademicRecord';
import StudentHomework from './pages/StudentHomework';
import TeacherHomework from './pages/TeacherHomework';
import Desktop from './pages/Desktop';
import __Layout from './Layout.jsx';


export const PAGES = {
    "Assignments": Assignments,
    "Attendance": Attendance,
    "Classes": Classes,
    "Dashboard": Dashboard,
    "Diary": Diary,
    "Grades": Grades,
    "LibraryPage": LibraryPage,
    "Messages": Messages,
    "Registration": Registration,
    "Reports": Reports,
    "SchoolCalendar": SchoolCalendar,
    "SettingsPage": SettingsPage,
    "StudentEnrollment": StudentEnrollment,
    "StudentGoals": StudentGoals,
    "Students": Students,
    "Subjects": Subjects,
    "TeacherCalendar": TeacherCalendar,
    "TeacherPortal": TeacherPortal,
    "Teachers": Teachers,
    "UserManagement": UserManagement,
    "AcademicRecord": AcademicRecord,
    "StudentHomework": StudentHomework,
    "TeacherHomework": TeacherHomework,
    "Desktop": Desktop,
}

export const pagesConfig = {
    mainPage: "Desktop",
    Pages: PAGES,
    Layout: __Layout,
};