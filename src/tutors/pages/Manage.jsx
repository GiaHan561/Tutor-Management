import { useState } from "react";
import { Link } from "react-router-dom";
import { useTutor } from "../TutorAuth.jsx";
import { allClasses, myStatus, hasBooking, replyInvite, withdrawApplication, tBadge } from "../tutorStore.js";

const TABS = ["Tất cả", "Lời mời", "Chờ duyệt", "Chưa xếp lịch"];

export default function Manage() {
  const { user } = useTutor();
  const [tab, setTab] = useState(TABS[0]);
  const [q, setQ] = useState("");
  const [, force] = useState(0);
  const re = () => force((x) => x + 1);

  const rel = allClasses().map((c) => ({ c, st: myStatus(c, user) })).filter((x) => x.st)
    .filter(({ c, st }) => (tab === "Tất cả" || (tab === "Lời mời" && st === "Lời mời") || (tab === "Chờ duyệt" && st === "Chờ xử lý") ||
      (tab === "Chưa xếp lịch" && st === "Đã chấp nhận" && !hasBooking(c, user))) &&
      `${c.subject} ${c.id} ${c.student}`.toLowerCase().includes(q.toLowerCase()));

  return (
    <>
      <header className="pa-header small">
        <h2>Quản lý lớp đang dạy</h2>
        <input className="pa-search" placeholder="Tìm theo mã lớp, môn, học sinh..." value={q} onChange={(e) => setQ(e.target.value)} />
      </header>
      <div className="pa-body">
        <div className="pa-pills">{TABS.map((t) => <button key={t} className={tab === t ? "on" : ""} onClick={() => setTab(t)}>{t}</button>)}</div>
        {rel.length === 0 ? (
          <div className="pa-empty">
            <p><b>Danh sách lớp trống</b><br />Hiện tại bạn chưa có lớp.</p>
            <Link to="/tutor/jobs" className="pa-btn">Tìm lớp dạy</Link>
          </div>
        ) : rel.map(({ c, st }) => (
          <div className="pa-card" key={c.id}>
            <div className="pa-class-top"><strong>{c.subject} - {c.grade}</strong><span className={"pa-badge " + tBadge(st)}>{st}</span></div>
            <p>Mã lớp: {c.id} • Học sinh: {c.student}</p>
            <p>{c.perWeek} buổi/tuần • {c.minutes} phút/buổi • {c.mode}</p>
            {c.detail && <p>Yêu cầu: {c.detail}</p>}
            <div className="pa-mini">
              {st === "Lời mời" && <>
                <button className="g" onClick={() => { replyInvite(user, c, true); re(); }}>Chấp nhận</button>
                <button className="r" onClick={() => { replyInvite(user, c, false); re(); }}>Từ chối</button></>}
              {st === "Chờ xử lý" && <button className="r" onClick={() => { if (confirm("Rút đơn ứng tuyển?")) { withdrawApplication(user, c); re(); } }}>Rút đơn</button>}
              {st === "Đã chấp nhận" && (hasBooking(c, user)
                ? <Link className="pa-btn sm" to="/tutor/schedule">Xem lịch dạy</Link>
                : <span className="tu-note">Chưa xếp lịch: đợi phụ huynh đặt lịch học với bạn.</span>)}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
