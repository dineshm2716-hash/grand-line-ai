import { Navigate, Route, Routes } from 'react-router-dom';
import AppLayout from './layouts/AppLayout';
import AuthLayout from './layouts/AuthLayout';
import { ProtectedRoute, PublicOnlyRoute } from './components/RouteGuards';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import Dashboard from './pages/Dashboard';
import Navigator from './pages/Navigator';
import Bottle from './pages/Bottle';
import Scroll from './pages/Scroll';
import Log from './pages/Log';
import Missions from './pages/Missions';
import Engineer from './pages/Engineer';
import Records from './pages/Records';
import Cabin from './pages/Cabin';
import NotFound from './pages/NotFound';

export default function App() {
  return (
    <Routes>
      <Route element={<PublicOnlyRoute />}>
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
        </Route>
      </Route>

      {/* Reset link can be opened whether or not a session exists */}
      <Route element={<AuthLayout />}>
        <Route path="/reset-password" element={<ResetPassword />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/navigator" element={<Navigator />} />
          <Route path="/navigator/:id" element={<Navigator />} />
          <Route path="/bottle" element={<Bottle />} />
          <Route path="/scroll" element={<Scroll />} />
          <Route path="/log" element={<Log />} />
          <Route path="/missions" element={<Missions />} />
          <Route path="/engineer" element={<Engineer />} />
          <Route path="/records" element={<Records />} />
          <Route path="/cabin" element={<Cabin />} />
        </Route>
      </Route>

      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
