import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { StoreProvider } from './context/StoreContext';
import { AuthProvider } from './context/AuthContext';
import PrivateRoute from './components/PrivateRoute';
import DashboardLayout from './layouts/DashboardLayout';
import Login from './pages/Login';

import Dashboard from './components/Dashboard';
import InventoryView from './components/InventoryView';
import SalesView from './components/SalesView';
import UsersView from './components/UsersView';
import CarteraView from './components/CarteraView';
import HistoryView from './components/HistoryView';
import BackupView from './components/BackupView';
import BranchesView from './components/BranchesView';
import StaffView from './components/StaffView';

function App() {
  return (
    <AuthProvider>
      <StoreProvider>
        <HashRouter>
          <Routes>
            <Route path="/login" element={<Login />} />

            <Route element={
              <PrivateRoute>
                <DashboardLayout />
              </PrivateRoute>
            }>
              <Route path="/" element={<Dashboard />} />
              <Route path="/inventory" element={<InventoryView />} />
              <Route path="/sales" element={<SalesView />} />
              <Route path="/users" element={<UsersView />} />
              <Route path="/cartera" element={<CarteraView />} />
              <Route path="/history" element={<HistoryView />} />
              <Route path="/backup" element={<BackupView />} />
              <Route path="/branches" element={<BranchesView />} />
              <Route path="/staff" element={<StaffView />} />
            </Route>

            {/* Catch-all route */}
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </HashRouter>
      </StoreProvider>
    </AuthProvider>
  );
}

export default App;
