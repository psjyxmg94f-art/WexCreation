
import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LifeProvider } from './context/LifeContext';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { Habits } from './pages/Habits';
import { Finances } from './pages/Finances';
import { Workouts } from './pages/Workouts';
import { Study } from './pages/Study';
import { Assistant } from './pages/Assistant';
import { Nutrition } from './pages/Nutrition';
import { CalendarGoals } from './pages/CalendarGoals';
import { TimeCapsulePage } from './pages/TimeCapsule';
import { Sketchpad } from './pages/Sketchpad';
import { Locker } from './pages/Locker';
import { AuthPage } from './pages/AuthPage';

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  if (!user) return <AuthPage />;
  return <Layout>{children}</Layout>;
};

function App() {
  return (
    <AuthProvider>
      <LifeProvider>
        <HashRouter>
          <Routes>
            <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="/ai-coach" element={<ProtectedRoute><Assistant /></ProtectedRoute>} />
            <Route path="/habits" element={<ProtectedRoute><Habits /></ProtectedRoute>} />
            <Route path="/workouts" element={<ProtectedRoute><Workouts /></ProtectedRoute>} />
            <Route path="/nutrition" element={<ProtectedRoute><Nutrition /></ProtectedRoute>} />
            <Route path="/finance" element={<ProtectedRoute><Finances /></ProtectedRoute>} />
            <Route path="/study" element={<ProtectedRoute><Study /></ProtectedRoute>} />
            <Route path="/calendar" element={<ProtectedRoute><CalendarGoals /></ProtectedRoute>} />
            <Route path="/capsule" element={<ProtectedRoute><TimeCapsulePage /></ProtectedRoute>} />
            <Route path="/sketch" element={<ProtectedRoute><Sketchpad /></ProtectedRoute>} />
            <Route path="/locker" element={<ProtectedRoute><Locker /></ProtectedRoute>} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </HashRouter>
      </LifeProvider>
    </AuthProvider>
  );
}

export default App;
