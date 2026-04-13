import React, { useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, AuthContext } from './context/AuthContext';

// Layout & Components
import Navbar from './components/NavBar';

// Pages
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import PublicPortal from './pages/PublicPortal';
import FileCase from './pages/FileCase';
import CaseDetail from './pages/CaseDetail';

// Legacy / Public Pages
import Home from './pages/Home';
import Deadlines from './pages/Deadlines';
import CaseSimulation from './pages/CaseSimulation';
import Lawyers from './pages/Lawyers';
import Judges from './pages/Judges';

const PrivateRoute = ({ children }) => {
  const { user, loading } = useContext(AuthContext);
  if (loading) return <div>Loading...</div>;
  return user ? children : <Navigate to="/login" />;
};

const RoleRoute = ({ children, roles }) => {
  const { user, loading } = useContext(AuthContext);
  if (loading) return <div>Loading...</div>;
  if (!user || !roles.includes(user.role)) return <Navigate to="/dashboard" />;
  return children;
};

const AppRoutes = () => {
  const { user } = useContext(AuthContext);

  return (
    <Router>
      <Navbar />
      <div className="container-fluid p-0">
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/" element={<Home />} />
          <Route path="/deadlines" element={<Deadlines />} />
          <Route path="/simulate" element={<CaseSimulation />} />
          <Route path="/lawyers" element={<Lawyers />} />
          <Route path="/judges" element={<Judges />} />

          <Route path="/dashboard" element={
            <PrivateRoute>
              <Dashboard />
            </PrivateRoute>
          } />

          <Route path="/case/:id" element={
            <PrivateRoute>
              <CaseDetail />
            </PrivateRoute>
          } />

          <Route path="/public" element={
            <RoleRoute roles={['Public']}>
              <PublicPortal />
            </RoleRoute>
          } />

          <Route path="/file-case" element={
            <RoleRoute roles={['Public']}>
              <FileCase />
            </RoleRoute>
          } />

          <Route path="*" element={
            user ? <Navigate to="/dashboard" /> : <Navigate to="/login" />
          } />
        </Routes>
      </div>
    </Router>
  );
};

function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}

export default App;