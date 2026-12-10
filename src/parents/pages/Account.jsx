import { useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext.jsx";

export default function Account() {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  const soon = () => alert("Chức năng sẽ được bổ sung ở bước sau.");
  const rows = [
    ["Thông báo", "🔔", () => nav("/parent/notifications")],
    ["Báo cáo học tập", "📝", () => nav("/parent/reports")],
    ["Lịch học & Đánh giá", "📅", () => nav("/parent/schedule")],
    ["Thanh toán & Hóa đơn", "💳", () => nav("/parent/payments")],
    ["Yêu cầu tìm gia sư", "📋", () => nav("/parent/manage")],
    ["Liên hệ hỗ trợ", "🎧", soon],
  ];

  return (
    <>
      <header className="pa-header center">
        <div className="pa-avatar big">{user.name.split(" ").pop()[0]}</div>
        <h2>{user.name}</h2>
        <small>{user.phone} • {user.role}</small>
      </header>
      <div className="pa-body">
        {rows.map(([label, icon, fn]) => (
          <button key={label} className="pa-card pa-row" onClick={fn}><span>{icon}</span>{label}<em>›</em></button>
        ))}
        <button className="pa-btn danger" onClick={() => { logout(); nav("/parent/login"); }}>Đăng xuất</button>
      </div>
    </>
  );
}
