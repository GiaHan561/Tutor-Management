import { useNavigate } from "react-router-dom";
import { useTutor } from "../TutorAuth.jsx";
import { getProfile, tBadge } from "../tutorStore.js";

export default function Account() {
  const { user, logout } = useTutor();
  const nav = useNavigate();
  const p = getProfile(user);
  const groups = [
    ["Hồ sơ", [["Hồ sơ gia sư", "👤", "/tutor/profile"], ["Lịch rảnh", "🗓️", "/tutor/availability"]]],
    ["Quản lý thu nhập", [["Thông tin thu nhập & ví", "💰", "/tutor/income"]]],
    ["Hủy ca / Xin nghỉ phép", [["Xin nghỉ phép / Hủy chủ nhiệm", "🏖️", "/tutor/leave"]]],
    ["Học tập & Feedback", [["Báo cáo học tập", "📝", "/tutor/reports"], ["Quản lý Feedback", "⭐", "/tutor/feedback"], ["Thông báo", "🔔", "/tutor/notifications"]]],
    ["Hỗ trợ", [["Liên hệ hỗ trợ", "🎧", null]]],
  ];
  return (
    <>
      <header className="pa-header center">
        <div className="pa-avatar big">{p.name.split(" ").pop()[0]}</div>
        <h2>{p.name}</h2>
        <small>{user.phone} • {user.email}</small>
        <div style={{ marginTop: 8 }}><span className={"pa-badge " + tBadge(p.status)}>Hồ sơ: {p.status}</span></div>
      </header>
      <div className="pa-body">
        {groups.map(([title, rows]) => (
          <div key={title}>
            <h3>{title}</h3>
            {rows.map(([label, icon, to]) => (
              <button key={label} className="pa-card pa-row" onClick={() => (to ? nav(to) : alert("Liên hệ bộ phận hỗ trợ: support@giasuconnect.vn"))}>
                <span>{icon}</span>{label}<em>›</em>
              </button>
            ))}
          </div>
        ))}
        <button className="pa-btn danger" onClick={() => { logout(); nav("/tutor/login"); }}>Đăng xuất</button>
      </div>
    </>
  );
}
