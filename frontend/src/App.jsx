import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import AppNavbar from './components/Common/Navbar';
import Footer from './components/Common/Footer';
import Home from './components/Home';
import Login from './components/Auth/Login';
import Register from './components/Auth/Register';
import BookAppointment from './components/Booking/BookAppointment';
import PatientDashboard from './components/Dashboards/PatientDashboard';
import DoctorDashboard from './components/Dashboards/DoctorDashboard';
import PrivateRoute from './components/Common/PrivateRoute';

// Helper component to route user to correct dashboard based on role
const DashboardRouter = () => {
  const { user } = useAuth();
  if (user?.role === 'doctor' || user?.role === 'admin') {
    return <DoctorDashboard />;
  }
  return <PatientDashboard />;
};

const App = () => {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <div className="d-flex flex-column min-vh-100" style={{ backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)' }}>
            <AppNavbar />
            <main className="flex-grow-1">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                
                <Route 
                  path="/book" 
                  element={
                    <PrivateRoute>
                      <BookAppointment />
                    </PrivateRoute>
                  } 
                />
                
                <Route 
                  path="/dashboard" 
                  element={
                    <PrivateRoute>
                      <DashboardRouter />
                    </PrivateRoute>
                  } 
                />

                {/* Catch-all route */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </main>
            <Footer />
          </div>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
};

export default App;
