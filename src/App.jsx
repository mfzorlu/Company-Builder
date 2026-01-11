import React from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import Login from './pages/Login'
import Register from './pages/Register'
import ProtectedRoute from './components/ProtectedRoute'
import Layout from './components/Layout'
// Pages
import DashboardSummary from './pages/DashboardSummary'
import EmployeesList from './pages/EmployeesList'
import EmployeeNew from './pages/EmployeeNew'
import EmployeeDetail from './pages/EmployeeDetail'
import TasksList from './pages/TasksList'
import TaskNew from './pages/TaskNew'
import TaskDetail from './pages/TaskDetail'
import Company from './pages/Company'  // ✅ Sadece bu satır
import TeamTask from './pages/TeamTask'
import Settings from './pages/Settings'
import Profile from './pages/Profile'

import { SettingsProvider } from './context/SettingsContext'

function App() {
  return (
    <AuthProvider>
      <SettingsProvider>
        <Router>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route element={<ProtectedRoute />}>
              <Route element={<Layout />}>
                <Route path="/dashboard" element={<DashboardSummary />} />
                <Route path="/" element={<Navigate to="/dashboard" replace />} />
                <Route path="/employees" element={<EmployeesList />} />
                <Route path="/employees/new" element={<EmployeeNew />} />
                <Route path="/employees/:id" element={<EmployeeDetail />} />
                <Route path="/tasks" element={<TasksList />} />
                <Route path="/tasks/new" element={<TaskNew />} />
                <Route path="/tasks/:id" element={<TaskDetail />} />
                <Route path="/company" element={<Company />} />
                <Route path="/company/teams/:teamId/task" element={<TeamTask />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="/settings" element={<Settings />} />
              </Route>
            </Route>
          </Routes>
        </Router>
      </SettingsProvider>
    </AuthProvider>
  )
}

export default App