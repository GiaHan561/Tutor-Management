import { Routes, Route, Navigate, Outlet, useLocation, NavLink } from "react-router-dom";
import { TutorProvider, useTutor } from "./TutorAuth.jsx";
import Auth from "./pages/Auth.jsx";
import Home from "./pages/Home.jsx";
import Jobs from "./pages/Jobs.jsx";
import Manage from "./pages/Manage.jsx";
import Schedule from "./pages/Schedule.jsx";
import Income from "./pages/Income.jsx";
import Account from "./pages/Account.jsx";
import Profile from "./pages/Profile.jsx";
import Availability from "./pages/Availability.jsx";
import Leave from "./pages/Leave.jsx";
import Feedback from "./pages/Feedback.jsx";
import Reports from "./pages/Reports.jsx";
import Notifications from "./pages/Notifications.jsx";
import "../parents/parent.css";
import "../parents/booking.css";
import "./tutor.css";

const NAV = [{ to: "/tutor", label: "Trang chủ", icon: "🏠", end: true }, { to: "/tutor/manage", label: "Quản lý", icon: "📋" }, { to: "/tutor/account", label: "Tài khoản", icon: "👤" }];

function Protected() {
  const { user } = useTutor();
  const { pathname } = useLocation();
  if (!user) return <Navigate to="/tutor/login" replace />;
  const showNav = ["/tutor", "/tutor/", "/tutor/manage", "/tutor/account"].includes(pathname);
  return (
    <>
      <div className="pa-screen"><Outlet /></div>
      {showNav && (
        <nav className="pa-nav">
          {NAV.map((i) => (
            <NavLink key={i.to} to={i.to} end={i.end} className={({ isActive }) => "pa-nav-item" + (isActive ? " active" : "")}>
              <span>{i.icon}</span>{i.label}
            </NavLink>
          ))}
        </nav>
      )}
    </>
  );
}

export default function TutorApp() {
  return (
    <TutorProvider>
      <div className="pa-root">
        <div className="pa-phone">
          <Routes>
            <Route path="login" element={<Auth mode="login" />} />
            <Route path="register" element={<Auth mode="register" />} />
            <Route element={<Protected />}>
              <Route index element={<Home />} />
              <Route path="jobs" element={<Jobs />} />
              <Route path="manage" element={<Manage />} />
              <Route path="schedule" element={<Schedule />} />
              <Route path="income" element={<Income />} />
              <Route path="account" element={<Account />} />
              <Route path="profile" element={<Profile />} />
              <Route path="availability" element={<Availability />} />
              <Route path="leave" element={<Leave />} />
              <Route path="feedback" element={<Feedback />} />
              <Route path="reports" element={<Reports />} />
              <Route path="notifications" element={<Notifications />} />
            </Route>
            <Route path="*" element={<Navigate to="/tutor" replace />} />
          </Routes>
        </div>
      </div>
    </TutorProvider>
  );
}
