import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import WorkspaceDetail from './pages/WorkspaceDetail';
import Register from './pages/Register';
import Landing from './pages/Landing';
function App() {
  return (
    <Router>
      <Routes>
        {/* If the URL is /login, show the Login component */}
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<Landing />} />
        {/* If the URL is /dashboard, show the Dashboard component */}
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/register" element={<Register />} />
        <Route path="*" element={<Navigate to="/" />} />
        <Route path="/workspace/:id" element={<WorkspaceDetail />} />
      </Routes>
    </Router>
  );
}

export default App;