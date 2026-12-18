import React from 'react';
import { HashRouter, Route, Routes } from 'react-router-dom';
import { useAttendSafeData } from './hooks/useAttendSafeData';
import { Layout } from './components/Layout';
import { DashboardPage } from './pages/DashboardPage';
import { MarkPage } from './pages/MarkPage';
import { SubjectsPage } from './pages/SubjectsPage';
import { TimetablePage } from './pages/TimetablePage';
import { CalendarPage } from './pages/CalendarPage';

export const App: React.FC = () => {
  const { subjects, timetableSlots, attendanceRecords, calendarEvents, settings } =
    useAttendSafeData();

  return (
    <HashRouter>
      <Layout settings={settings}>
        <Routes>
          <Route
            path="/"
            element={
              <DashboardPage
                subjects={subjects}
                slots={timetableSlots}
                records={attendanceRecords}
                events={calendarEvents}
                settings={settings}
              />
            }
          />
          <Route
            path="/mark"
            element={
              <MarkPage
                subjects={subjects}
                slots={timetableSlots}
                records={attendanceRecords}
                events={calendarEvents}
              />
            }
          />
          <Route
            path="/subjects"
            element={<SubjectsPage subjects={subjects} settings={settings} />}
          />
          <Route
            path="/timetable"
            element={<TimetablePage subjects={subjects} slots={timetableSlots} />}
          />
          <Route
            path="/calendar"
            element={<CalendarPage events={calendarEvents} settings={settings} />}
          />
          <Route
            path="/planner"
            element={<p className="text-sm text-slate-500">Planner coming in M3.</p>}
          />
          <Route
            path="/analytics"
            element={<p className="text-sm text-slate-500">Analytics coming in M3.</p>}
          />
          <Route
            path="/backup"
            element={<p className="text-sm text-slate-500">Backup coming in M3.</p>}
          />
        </Routes>
      </Layout>
    </HashRouter>
  );
};
