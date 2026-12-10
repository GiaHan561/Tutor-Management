import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext.jsx";
import { SUBJECTS, TUTORS, getClasses } from "../data.js";
import { refresh } from "../bookings.js";
import { unreadCount } from "../notifications.js";
import ClassCard from "../components/ClassCard.jsx";

export default function Home() {
  const { user } = useAuth();
  const nav = useNavigate();
  const [q, setQ] = useState("");
  refresh(user.phone); // cập nhật nhắc lịch / tự xác nhận buổi học trước khi đếm thông báo
  const unread = unreadCount(user.phone);
  const classes = getClasses(user.phone);
  const found = q.trim() ? TUTORS.filter((t) => `${t.name} ${t.subject} ${t.school} ${t.area}`.toLowerCase().includes(q.toLowerCase())) : [];

  return (
    <>
      <header className="pa-header">
        <div className="pa-header-row">
          <div>
            <small>Xin chào, {user.role}</small>
            <h2>{user.name}</h2>
          </div>
          <button className="pa-bell" onClick={() => nav("/parent/notifications")} aria-label="Thông báo">
            🔔{unread > 0 && <span className="pa-dot">{unread > 9 ? "9+" : unread}</span>}
          </button>
        </div>
        <input className="pa-search" placeholder="Tìm gia sư, môn học, trường, khu vực..." value={q} onChange={(e) => setQ(e.target.value)} />
      </header>

      <div className="pa-body">
        {q.trim() ? (
          <>
            <h3>Kết quả tìm kiếm ({found.length})</h3>
            {found.length === 0 && <p className="pa-empty">Không tìm thấy gia sư phù hợp. Hãy thử từ khóa khác.</p>}
            {found.map((t) => (
              <Link key={t.id} to={`/parent/tutor/${t.id}`} className="pa-card pa-tutor">
                <div className="pa-avatar">{t.name.split(" ").pop()[0]}</div>
                <div><strong>{t.name}</strong><p>{t.school} • {t.subject}</p></div>
              </Link>
            ))}
          </>
        ) : (
          <>
            <h3>Môn học</h3>
            <div className="pa-grid4">
              {SUBJECTS.map((s) => (
                <button key={s.key} className="pa-subject" onClick={() => nav(`/parent/subject/${encodeURIComponent(s.key)}`)}>
                  <span>{s.icon}</span>{s.key}
                </button>
              ))}
            </div>

            <h3>Lớp của tôi</h3>
            {classes.length === 0 ? (
              <p className="pa-empty">Bạn chưa tạo yêu cầu lớp nào. Nhấn nút + để tìm gia sư cho con.</p>
            ) : (
              classes.slice(0, 3).map((c) => <ClassCard key={c.id} c={c} />)
            )}
          </>
        )}
      </div>
      <Link to="/parent/create" className="pa-fab" aria-label="Tạo yêu cầu lớp mới">+</Link>
    </>
  );
}
