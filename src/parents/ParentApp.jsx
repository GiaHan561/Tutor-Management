import { Routes, Route, Navigate, Outlet, useLocation } from "react-router-dom";
import { AuthProvider, useAuth } from "./AuthContext.jsx";
import BottomNav from "./components/BottomNav.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import Home from "./pages/Home.jsx";
import TutorList from "./pages/TutorList.jsx";
import TutorDetail from "./pages/TutorDetail.jsx";
import CreateRequest from "./pages/CreateRequest.jsx";
import Manage from "./pages/Manage.jsx";
import Account from "./pages/Account.jsx";
import Booking from "./pages/Booking.jsx";
import Pay from "./pages/Pay.jsx";
import Schedule from "./pages/Schedule.jsx";
import Payments from "./pages/Payments.jsx";
import Notifications from "./pages/Notifications.jsx";
import Reports from "./pages/Reports.jsx";
import "./parent.css";
import "./booking.css";

function Protected() {
  const { user } = useAuth();
  const { pathname } = useLocation();
  if (!user) return <Navigate to="/parent/login" replace />;
  const showNav = ["/parent", "/parent/", "/parent/manage", "/parent/account"].includes(pathname);
  return (
    <>
      <div className="pa-screen"><Outlet /></div>
      {showNav && <BottomNav />}
    </>
  );
}

export default function ParentApp() {
  return (
    <AuthProvider>
      <div className="pa-root">
        <div className="pa-phone">
          <Routes>
            <Route path="login" element={<Login />} />
            <Route path="register" element={<Register />} />
            <Route element={<Protected />}>
              <Route index element={<Home />} />
              <Route path="subject/:subject" element={<TutorList />} />
              <Route path="tutor/:id" element={<TutorDetail />} />
              <Route path="book/:id" element={<Booking />} />
              <Route path="pay/:bid" element={<Pay />} />
              <Route path="schedule" element={<Schedule />} />
              <Route path="payments" element={<Payments />} />
              <Route path="notifications" element={<Notifications />} />
              <Route path="reports" element={<Reports />} />
              <Route path="create" element={<CreateRequest />} />
              <Route path="manage" element={<Manage />} />
              <Route path="account" element={<Account />} />
            </Route>
            <Route path="*" element={<Navigate to="/parent" replace />} />
          </Routes>
        </div>
      </div>
    </AuthProvider>
  );
}
