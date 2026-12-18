import React from 'react';
import { HashRouter, Route, Routes } from 'react-router-dom';
import { useAttendSafeData } from './hooks/useAttendSafeData';
import { Layout } from './components/Layout';
import { SyncControl } from './components/SyncControl';
import { QuickMarkBar } from './components/QuickMarkBar';
import { RemindersBanner } from './components/RemindersBanner';
import { DashboardPage } from './pages/DashboardPage';
import { MarkPage } from './pages/MarkPage';
import { SubjectsPage } from './pages/SubjectsPage';
import { TimetablePage } from './pages/TimetablePage';
import { CalendarPage } from './pages/CalendarPage';
import { PlannerPage } from './pages/PlannerPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { BackupPage } from './pages/BackupPage';

export const App: React.FC = () => {
  const { subjects, timetableSlots, attendanceRecords, calendarEvents, settings } =
    useAttendSafeData();

  return (
    <HashRouter>
      <Layout settings={settings} syncBadge={<SyncControl />}>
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
                remindersBanner={
                  <RemindersBanner
                    subjects={subjects}
                    slots={timetableSlots}
                    records={attendanceRecords}
                    events={calendarEvents}
                  />
                }
                quickMarkBar={
                  <QuickMarkBar
                    slots={timetableSlots}
                    records={attendanceRecords}
                    events={calendarEvents}
                  />
                }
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
            element={
              <PlannerPage
                subjects={subjects}
                slots={timetableSlots}
                records={attendanceRecords}
                events={calendarEvents}
                settings={settings}
              />
            }
          />
          <Route
            path="/analytics"
            element={<AnalyticsPage subjects={subjects} records={attendanceRecords} />}
          />
          <Route
            path="/backup"
            element={<BackupPage subjects={subjects} records={attendanceRecords} />}
          />
        </Routes>
      </Layout>
    </HashRouter>
  );
};
