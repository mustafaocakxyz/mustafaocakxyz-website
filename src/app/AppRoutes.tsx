import { Navigate, Route, Routes } from 'react-router-dom';
import { AppAuthProvider } from './AppAuthContext';
import { AdminChatPage } from './pages/AdminChatPage';
import { AdminLibraryPage } from './pages/AdminLibraryPage';
import { AdminPaymentsPage } from './pages/AdminPaymentsPage';
import { AdminPreviewPage } from './pages/AdminPreviewPage';
import { AdminSettingsPage } from './pages/AdminSettingsPage';
import { AdminShowcasePage } from './pages/AdminShowcasePage';
import { AdminTeaPage } from './pages/AdminTeaPage';
import { AdminYcaPage } from './pages/AdminYcaPage';
import { AdminFormResultsPage } from './pages/AdminFormResultsPage';
import { AppLoginPage } from './pages/AppLoginPage';
import { AssistantTestPage } from './pages/AssistantTestPage';
import { StudentChatPage } from './pages/StudentChatPage';
import { StudentDashboardPage } from './pages/StudentDashboardPage';
import { StudentDenemesPage } from './pages/StudentDenemesPage';
import { StudentKonuPage } from './pages/StudentKonuPage';
import { StudentPaymentPage } from './pages/StudentPaymentPage';
import { AdminDesignStudy } from './preview/AdminDesignStudy';

export function AppRoutes() {
  return (
    <AppAuthProvider>
      <AdminDesignStudy />
      <Routes>
        <Route index element={<AppLoginPage />} />
        <Route path="student" element={<StudentDashboardPage />} />
        <Route path="student/chat" element={<StudentChatPage />} />
        <Route path="student/denemeler" element={<StudentDenemesPage />} />
        <Route path="student/konu" element={<StudentKonuPage />} />
        <Route path="student/odeme" element={<StudentPaymentPage />} />
        <Route path="admin" element={<AdminPreviewPage />} />
        <Route path="admin/preview" element={<Navigate to="/app/admin" replace />} />
        <Route path="admin/settings" element={<AdminSettingsPage />} />
        <Route path="admin/tea" element={<AdminTeaPage />} />
        <Route path="admin/yca" element={<AdminYcaPage />} />
        <Route path="admin/library" element={<AdminLibraryPage />} />
        <Route path="admin/showcase" element={<AdminShowcasePage />} />
        <Route path="admin/odemeler" element={<AdminPaymentsPage />} />
        <Route path="admin/chat" element={<AdminChatPage />} />
        <Route path="admin/form-sonuclari" element={<AdminFormResultsPage />} />
        <Route path="assistant-test" element={<AssistantTestPage />} />
        <Route path="*" element={<Navigate to="/app" replace />} />
      </Routes>
    </AppAuthProvider>
  );
}
