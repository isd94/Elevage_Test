import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'sonner';
import { AuthProvider } from '@/contexts/AuthContext';
import { LanguageProvider } from '@/contexts/LanguageContext';
import '@/App.css';

// Layout
import MainLayout from '@/components/layout/MainLayout';

// Pages
import LoginPage from '@/pages/LoginPage';
import RegisterPage from '@/pages/RegisterPage';
import DashboardPage from '@/pages/DashboardPage';
import AnimalsListPage from '@/pages/AnimalsListPage';
import AnimalDetailPage from '@/pages/AnimalDetailPage';
import NewAnimalPage from '@/pages/NewAnimalPage';
import UsersPage from '@/pages/UsersPage';
import BouclesPage from '@/pages/BouclesPage';
import DeclarationsPage from '@/pages/DeclarationsPage';
import VerificationPage from '@/pages/VerificationPage';
import SlaughterPage from '@/pages/SlaughterPage';
import AuditLogsPage from '@/pages/AuditLogsPage';
import NotFoundPage from '@/pages/NotFoundPage';

function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* Public Routes */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            
            {/* Protected Routes */}
            <Route path="/" element={<MainLayout />}>
              <Route index element={<Navigate to="/dashboard" replace />} />
              <Route path="dashboard" element={<DashboardPage />} />
              
              {/* Animals */}
              <Route path="animals" element={<AnimalsListPage />} />
              <Route path="animals/new" element={<NewAnimalPage />} />
              <Route path="animals/:id" element={<AnimalDetailPage />} />
              <Route path="animals/:id/edit" element={<NewAnimalPage />} />
              
              {/* Admin Routes */}
              <Route path="users" element={<UsersPage />} />
              <Route path="agents" element={<UsersPage />} />
              <Route path="boucles" element={<BouclesPage />} />
              <Route path="movements" element={<AnimalsListPage />} />
              <Route path="declarations" element={<DeclarationsPage />} />
              <Route path="statistics" element={<DashboardPage />} />
              <Route path="audit-logs" element={<AuditLogsPage />} />
              
              {/* Verification & Slaughter */}
              <Route path="verify" element={<VerificationPage />} />
              <Route path="slaughter" element={<SlaughterPage />} />
              <Route path="certificates" element={<SlaughterPage />} />
              
              {/* Profile */}
              <Route path="profile" element={<DashboardPage />} />
            </Route>
            
            {/* 404 */}
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </BrowserRouter>
        <Toaster 
          position="top-right" 
          richColors 
          toastOptions={{
            style: {
              fontFamily: 'Inter, sans-serif'
            }
          }}
        />
      </AuthProvider>
    </LanguageProvider>
  );
}

export default App;
