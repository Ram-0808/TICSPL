import React, { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import axios from 'axios';
import { Toaster } from './components/ui/sonner';
import './App.css';

// Pages
import LandingPage from './pages/LandingPage';
import Dashboard from './pages/Dashboard';
import Events from './pages/Events';
import EventDetail from './pages/EventDetail';
import Checkout from './pages/Checkout';
import MyTickets from './pages/MyTickets';
import Documents from './pages/Documents';
import Projects from './pages/Projects';
import ProjectDetail from './pages/ProjectDetail';
import NewProject from './pages/NewProject';
import Messages from './pages/Messages';
import ThreadView from './pages/ThreadView';
import Settings from './pages/Settings';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminEvents from './pages/admin/AdminEvents';
import NewEvent from './pages/admin/NewEvent';
import AdminDocuments from './pages/admin/AdminDocuments';
import NewDocument from './pages/admin/NewDocument';
import AdminProjects from './pages/admin/AdminProjects';
import AdminUsers from './pages/admin/AdminUsers';
import AdminReports from './pages/admin/AdminReports';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8000';
const API = `${BACKEND_URL}/api`;

// Auth Context
export const AuthContext = React.createContext();

function App() {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) {
      fetchUser();
    } else {
      setLoading(false);
    }
  }, [token]);

  const fetchUser = async () => {
    try {
      const response = await axios.get(`${API}/auth/me`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUser(response.data);
    } catch (error) {
      console.error('Failed to fetch user', error);
      logout();
    } finally {
      setLoading(false);
    }
  };

  const login = (newToken, newUser) => {
    localStorage.setItem('token', newToken);
    setToken(newToken);
    setUser(newUser);
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  return (
    <AuthContext.Provider value={{ user, token, login, logout, API }}>
      <div className="App">
        <BrowserRouter>
          <Routes>
            <Route path="/" element={!user ? <LandingPage /> : <Navigate to="/dashboard" />} />
            
            {/* Protected User Routes */}
            <Route path="/dashboard" element={user ? <Dashboard /> : <Navigate to="/" />} />
            <Route path="/events" element={user ? <Events /> : <Navigate to="/" />} />
            <Route path="/events/:id" element={user ? <EventDetail /> : <Navigate to="/" />} />
            <Route path="/checkout/:eventId" element={user ? <Checkout /> : <Navigate to="/" />} />
            <Route path="/tickets" element={user ? <MyTickets /> : <Navigate to="/" />} />
            <Route path="/documents" element={user ? <Documents /> : <Navigate to="/" />} />
            <Route path="/projects" element={user ? <Projects /> : <Navigate to="/" />} />
            <Route path="/projects/new" element={user ? <NewProject /> : <Navigate to="/" />} />
            <Route path="/projects/:id" element={user ? <ProjectDetail /> : <Navigate to="/" />} />
            <Route path="/messages" element={user ? <Messages /> : <Navigate to="/" />} />
            <Route path="/messages/:threadId" element={user ? <ThreadView /> : <Navigate to="/" />} />
            <Route path="/settings" element={user ? <Settings /> : <Navigate to="/" />} />
            
            {/* Admin Routes */}
            <Route path="/admin" element={user?.role === 'ADMIN' ? <AdminDashboard /> : <Navigate to="/dashboard" />} />
            <Route path="/admin/events" element={user?.role === 'ADMIN' ? <AdminEvents /> : <Navigate to="/dashboard" />} />
            <Route path="/admin/events/new" element={user?.role === 'ADMIN' ? <NewEvent /> : <Navigate to="/dashboard" />} />
            <Route path="/admin/documents" element={user?.role === 'ADMIN' ? <AdminDocuments /> : <Navigate to="/dashboard" />} />
            <Route path="/admin/documents/new" element={user?.role === 'ADMIN' ? <NewDocument /> : <Navigate to="/dashboard" />} />
            <Route path="/admin/projects" element={user?.role === 'ADMIN' ? <AdminProjects /> : <Navigate to="/dashboard" />} />
            <Route path="/admin/users" element={user?.role === 'ADMIN' ? <AdminUsers /> : <Navigate to="/dashboard" />} />
            <Route path="/admin/reports" element={user?.role === 'ADMIN' ? <AdminReports /> : <Navigate to="/dashboard" />} />
          </Routes>
        </BrowserRouter>
        <Toaster position="top-right" />
      </div>
    </AuthContext.Provider>
  );
}

export default App;