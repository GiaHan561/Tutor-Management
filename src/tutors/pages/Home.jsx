import { Link, useNavigate } from "react-router-dom";
import { useTutor } from "../TutorAuth.jsx";
import { getProfile, allClasses, myStatus, income, parentName } from "../tutorStore.js";
import { refresh, money, fmtDate } from "../../parents/bookings.js";
import { unreadCount } from "../../parents/notifications.js";

export default function Home() {
  const { user } = useTutor();
  const nav = useNavigate();
  refresh(); // tự xác nhận các buổi quá 24h không khiếu nại
  const p = getProfile(user);
  const inc = income(user);
  const st = allClasses().map((c) => myStatus(c, user));
  const teaching = st.filter((s) => s === "Đã chấp nhận").length;
  const pending = st.filter((s) => s === "Chờ xử lý" || s === "Lời mời").length;
  const upcoming = inc.ss.filter((s) => s.status === "Sắp diễn ra").sort((a, b) => (a.date + a.slot).localeCompare(b.date + b.slot));
  const unread = unreadCount("t_" + user.phone);
  const quick = [["🔎", "Tìm lớp", "/tutor/jobs"], ["📅", "Lịch dạy", "/tutor/schedule"], ["💰", "Thu nhập", "/tutor/income"], ["📝", "Báo cáo", "/tutor/reports"]];
  const stats = [["Lớp đang dạy", teaching], ["Chờ phản hồi", pending], ["Buổi sắp tới", upcoming.length], ["Có thể rút", money(inc.available)]];

  return (
    <>
      <header className="pa-header">
        <div className="pa-header-row">
          <div><small>Xin chào, Gia sư</small><h2>{p.name}</h2></div>
          <button className="pa-bell" onClick={() => nav("/tutor/notifications")} aria-label="Thông báo">
            🔔{unread > 0 && <span className="pa-dot">{unread > 9 ? "9+" : unread}</span>}
          </button>
        </div>
      </header>
      <div className="pa-body">
        {p.status !== "Đã duyệt" ? (
          <div className="tu-banner">
            Hồ sơ của bạn đang ở trạng thái <b>{p.status}</b>. Cần được Quản trị viên duyệt trước khi ứng tuyển lớp và nhận lịch học.<br />
            <Link className="pa-link" to="/tutor/profile">Hoàn thiện hồ sơ →</Link>
          </div>
        ) : <div className="tu-banner ok">✅ Hồ sơ đã được xác minh. ID gia sư của bạn: <b>{user.id}</b></div>}

        <div className="pa-stats">{stats.map(([k, v]) => <div className="pa-card" key={k}><small>{k}</small><strong>{v}</strong></div>)}</div>
        <h3>Thao tác nhanh</h3>
        <div className="pa-grid4">
          {quick.map(([i, l, to]) => <button key={l} className="pa-subject" onClick={() => nav(to)}><span>{i}</span>{l}</button>)}
        </div>
        <h3>Buổi dạy sắp tới</h3>
        {upcoming.length === 0 && <p className="pa-empty">Chưa có buổi dạy nào sắp tới.</p>}
        {upcoming.slice(0, 3).map((s) => (
          <Link key={s.id} to="/tutor/schedule" className="pa-card">
            <strong>{s.subject} • {parentName(s.phone)}</strong>
            <p>Buổi {s.idx}/{s.total} • {fmtDate(s.date)} • {s.slot}</p>
          </Link>
        ))}
      </div>
    </>
  );
}
