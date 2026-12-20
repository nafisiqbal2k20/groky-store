import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { ScrollToTop } from './components/common/ScrollToTop';
import { AuthProvider } from './contexts/AuthContext';
import { SettingsProvider } from './contexts/SettingsContext';
import { ToastProvider } from './contexts/ToastContext';

import { HomePage } from './pages/public/HomePage';
import { ProjectsCatalogPage } from './pages/public/ProjectsCatalogPage';
import { ProjectDetailsPage } from './pages/public/ProjectDetailsPage';
import { CategoryPage } from './pages/public/CategoryPage';
import { AboutPage } from './pages/public/AboutPage';
import { ContactPage } from './pages/public/ContactPage';

import { AdminLoginPage } from './pages/admin/AdminLoginPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminProjectsPage } from './pages/admin/AdminProjectsPage';
import { AdminProjectFormPage } from './pages/admin/AdminProjectFormPage';
import { AdminCategoriesPage } from './pages/admin/AdminCategoriesPage';
import { AdminCategoryFormPage } from './pages/admin/AdminCategoryFormPage';
import { AdminStagePage } from './pages/admin/AdminStagePage';
import { AdminSettingsPage } from './pages/admin/AdminSettingsPage';
import { LiveDemoPage } from './pages/demos/LiveDemoPage';

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <SettingsProvider>
          <ToastProvider>
            <BrowserRouter>
              <ScrollToTop />
              <Routes>
                {/* Public Routes */}
                <Route path="/" element={<HomePage />} />
                <Route path="/projects" element={<ProjectsCatalogPage />} />
                <Route path="/projects/:slug" element={<ProjectDetailsPage />} />
                <Route path="/category/:slug" element={<CategoryPage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/demo/:niche" element={<LiveDemoPage />} />

                {/* Admin Routes */}
                <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
                <Route path="/admin/login" element={<AdminLoginPage />} />
                <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
                <Route path="/admin/projects" element={<AdminProjectsPage />} />
                <Route path="/admin/projects/new" element={<AdminProjectFormPage />} />
                <Route path="/admin/projects/edit/:id" element={<AdminProjectFormPage />} />
                <Route path="/admin/categories" element={<AdminCategoriesPage />} />
                <Route path="/admin/categories/new" element={<AdminCategoryFormPage />} />
                <Route path="/admin/categories/edit/:id" element={<AdminCategoryFormPage />} />
                <Route path="/admin/stage" element={<AdminStagePage />} />
                <Route path="/admin/settings" element={<AdminSettingsPage />} />

                {/* Fallback */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </BrowserRouter>
          </ToastProvider>
        </SettingsProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}
