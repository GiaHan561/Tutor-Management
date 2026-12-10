import { useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext.jsx";
import { getReportsFor } from "../bookings.js";

export default function Reports() {
  const { user } = useAuth();
  const nav = useNavigate();
  const list = getReportsFor(user.phone);
  return (
    <>
      <header className="pa-header small">
        <div className="pa-header-row">
          <button className="pa-back light" onClick={() => nav("/parent/account")} aria-label="Quay lại">←</button>
          <h2>Báo cáo học tập</h2><span />
        </div>
      </header>
      <div className="pa-body">
        {list.length === 0 && <p className="pa-empty">Gia sư chưa gửi báo cáo nào.</p>}
        {list.map((r) => (
          <div className="pa-card" key={r.id}>
            <div className="pa-class-top"><strong>{r.subject} • {r.tutorName}</strong><span className="pa-badge">Tháng {r.month}</span></div>
            <p><b>Nội dung đã học:</b> {r.content}</p>
            <p><b>Điểm mạnh:</b> {r.strengths || "—"}</p>
            <p><b>Cần cải thiện:</b> {r.improve || "—"}</p>
            <p><b>Bài tập về nhà:</b> {r.homework || "—"}</p>
          </div>
        ))}
      </div>
    </>
  );
}
