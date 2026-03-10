import { Routes, Route, Navigate } from 'react-router-dom';
import { UserRole } from '../types';
import { ProtectedRoute } from './ProtectedRoute';

// Layouts
import { AdminLayout } from '../layouts/AdminLayout';
import { ManagerLayout } from '../layouts/ManagerLayout';
import { CustomerLayout } from '../layouts/CustomerLayout';
import { AuthLayout } from '../layouts/AuthLayout';

// Pages
import { Login } from '../pages/auth/Login';
import { AdminDashboard } from '../pages/admin/Dashboard';
import { RestaurantManagement } from '../pages/admin/Restaurants';
import { ManagerDashboard } from '../pages/manager/Dashboard';
import { SpaceManagement } from '../pages/manager/Spaces';
import { Home } from '../pages/customer/Home';
import { RestaurantDetails } from '../pages/customer/RestaurantDetails';
import { Landing } from '../pages/customer/Landing';
import { ReservationManagement } from '../pages/manager/Reservations';

export const AppRoutes = () => {
  return (
    <Routes>
      {/* Auth Routes */}
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<Login />} />
      </Route>

      {/* Admin Routes */}
      <Route element={<ProtectedRoute allowedRoles={[UserRole.ADMIN]} />}>
        <Route element={<AdminLayout />}>
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/restaurants" element={<RestaurantManagement />} />
          <Route path="/admin/spaces" element={<SpaceManagement adminMode />} />
        </Route>
      </Route>

      {/* Manager Routes */}
      <Route element={<ProtectedRoute allowedRoles={[UserRole.MANAGER]} />}>
        <Route element={<ManagerLayout />}>
          <Route path="/manager" element={<ManagerDashboard />} />
          <Route path="/manager/spaces" element={<SpaceManagement />} />
          <Route path="/manager/reservations" element={<ReservationManagement />} />
        </Route>
      </Route>

      {/* Customer Routes */}
      <Route element={<CustomerLayout />}>
        <Route path="/" element={<Landing />} />
        <Route path="/restaurants" element={<Home />} />
        <Route path="/restaurant/:id" element={<RestaurantDetails />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};
