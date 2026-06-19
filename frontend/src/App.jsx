import React, { createContext, useContext, useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import LoginSignup from './pages/LoginSignup';
import Dashboard from './pages/Dashboard';
import EventManager from './pages/EventManager';
import NetworkDesigner from './pages/NetworkDesigner';

const AuthContext = createContext();
export const useAuth = () => useContext(AuthContext);

function App() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) setUser(JSON.parse(storedUser));
  }, []);

  const login = (userData, token) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      <Router>
        <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
          {user && (
            <nav className="bg-white border-b border-slate-200 px-6 py-4 flex justify-between items-center shadow-sm">
              <h1 className="text-xl font-bold text-blue-600">EventMesh</h1>
              <div className="flex items-center gap-4">
                <span className="text-sm text-slate-600">
                  {user.username} <span className="bg-blue-100 text-blue-700 px-2 py-0.5 rounded text-xs ml-2 font-semibold">{user.role}</span>
                </span>
                <button onClick={logout} className="text-sm font-semibold text-rose-600 hover:text-rose-800 transition-colors">
                  Logout
                </button>
              </div>
            </nav>
          )}
          
          <main className="p-6 max-w-6xl mx-auto">
            <Routes>
              <Route path="/login" element={!user ? <LoginSignup /> : <Navigate to="/" />} />
              <Route path="/" element={user ? <Dashboard /> : <Navigate to="/login" />} />
              <Route path="/events/:id/manage" element={user && user.role === 'Event Manager' ? <EventManager /> : <Navigate to="/" />} />
              <Route path="/events/:id/network" element={user && user.role === 'Network Engineer' ? <NetworkDesigner /> : <Navigate to="/" />} />
            </Routes>
          </main>
        </div>
      </Router>
    </AuthContext.Provider>
  );
}

export default App;
