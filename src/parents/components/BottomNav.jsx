import { NavLink } from "react-router-dom";

const items = [
  { to: "/parent", label: "Trang chủ", icon: "🏠", end: true },
  { to: "/parent/manage", label: "Quản lý", icon: "📋" },
  { to: "/parent/account", label: "Tài khoản", icon: "👤" },
];

export default function BottomNav() {
  return (
    <nav className="pa-nav">
      {items.map((i) => (
        <NavLink key={i.to} to={i.to} end={i.end} className={({ isActive }) => "pa-nav-item" + (isActive ? " active" : "")}>
          <span>{i.icon}</span>
          {i.label}
        </NavLink>
      ))}
    </nav>
  );
}