import { Routes, Route, Navigate, Outlet, useLocation, NavLink } from "react-router-dom";
import { AdminProvider, useAdmin } from "./AdminAuth.jsx";
import { pendingItems } from "./adminStore.js";
import Auth from "./pages/Auth.jsx";
import Home from "./pages/Home.jsx";
import Approvals from "./pages/Approvals.jsx";
import System from "./pages/System.jsx";
import Account from "./pages/Account.jsx";
import Users from "./pages/Users.jsx";
import Connections from "./pages/Connections.jsx";
import Transactions from "./pages/Transactions.jsx";
import Disputes from "./pages/Disputes.jsx";
import Stats from "./pages/Stats.jsx";
import Categories from "./pages/Categories.jsx";
import Settings from "./pages/Settings.jsx";
import Admins from "./pages/Admins.jsx";
import Log from "./pages/Log.jsx";
import "../parents/parent.css";
import "../parents/booking.css";
import "../tutors/tutor.css";

const NAV = [{ to: "/admin", label: "Trang chủ", icon: "🏠", end: true }, { to: "/admin/approvals", label: "Duyệt", icon: "✅" },
  { to: "/admin/system", label: "Quản lý", icon: "🛠️" }, { to: "/admin/account", label: "Tài khoản", icon: "👤" }];

function Protected() {
  const { admin } = useAdmin();
  const { pathname } = useLocation();
  if (!admin) return <Navigate to="/admin/login" replace />;
  const showNav = NAV.some((n) => n.to === pathname || n.to + "/" === pathname);
  const pending = pendingItems().length;
  return (
    <>
      <div className="pa-screen"><Outlet /></div>
      {showNav && (
        <nav className="pa-nav">
          {NAV.map((i) => (
            <NavLink key={i.to} to={i.to} end={i.end} className={({ isActive }) => "pa-nav-item" + (isActive ? " active" : "")}>
              <span>{i.icon}</span>{i.label}{i.to === "/admin/approvals" && pending > 0 ? ` (${pending})` : ""}
            </NavLink>
          ))}
        </nav>
      )}
    </>
  );
}

export default function AdminApp() {
  return (
    <AdminProvider>
      <div className="pa-root">
        <div className="pa-phone">
          <Routes>
            <Route path="login" element={<Auth />} />
            <Route element={<Protected />}>
              <Route index element={<Home />} />
              <Route path="approvals" element={<Approvals />} />
              <Route path="system" element={<System />} />
              <Route path="account" element={<Account />} />
              <Route path="tutors" element={<Users kind="tutor" />} />
              <Route path="parents" element={<Users kind="parent" />} />
              <Route path="classes" element={<Connections />} />
              <Route path="transactions" element={<Transactions />} />
              <Route path="disputes" element={<Disputes />} />
              <Route path="stats" element={<Stats />} />
              <Route path="categories" element={<Categories />} />
              <Route path="settings" element={<Settings />} />
              <Route path="admins" element={<Admins />} />
              <Route path="log" element={<Log />} />
            </Route>
            <Route path="*" element={<Navigate to="/admin" replace />} />
          </Routes>
        </div>
      </div>
    </AdminProvider>
  );
}
