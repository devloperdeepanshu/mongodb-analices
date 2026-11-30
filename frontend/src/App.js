import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { StorageProvider } from './context/StorageContext';
import AdminLayout from './layouts/AdminLayout';
import DashboardPage from './pages/DashboardPage';
import AnalyticsPage from './pages/AnalyticsPage';
import CollectionsPage from './pages/CollectionsPage';
import DatabaseOverviewPage from './pages/DatabaseOverviewPage';
import SharingSettingsPage from './pages/SharingSettingsPage';
import PublicDashboardPage from './pages/PublicDashboardPage';

function AdminRoutesWrapper() {
  return (
    <StorageProvider>
      <AdminLayout />
    </StorageProvider>
  );
}

function App() {
  return (
    <Routes>
      {/* Separate, isolated Public Read-Only Client Dashboard */}
      <Route path="/public/:token" element={<PublicDashboardPage />} />

      {/* Protected Admin Console Routes */}
      <Route element={<AdminRoutesWrapper />}>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/analytics" element={<AnalyticsPage />} />
        <Route path="/collections" element={<CollectionsPage />} />
        <Route path="/database" element={<DatabaseOverviewPage />} />
        <Route path="/sharing" element={<SharingSettingsPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
