import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTutor } from "../TutorAuth.jsx";
import { getReviews } from "../../parents/bookings.js";
import { store } from "../../parents/data.js";

export default function Feedback() {
  const { user } = useTutor();
  const nav = useNavigate();
  const [flags, setFlags] = useState(() => store.read("gs_flag_reviews", []));
  const rv = getReviews(user.id);
  const avg = rv.length ? (rv.reduce((a, r) => a + r.stars, 0) / rv.length).toFixed(1) : "—";
  const key = (r) => `${user.id}|${r.user}|${r.text}`;
  const flag = (r) => { const n = [...flags, key(r)]; store.write("gs_flag_reviews", n); setFlags(n); };

  return (
    <>
      <header className="pa-header small">
        <div className="pa-header-row">
          <button className="pa-back light" onClick={() => nav("/tutor/account")} aria-label="Quay lại">←</button>
          <h2>Quản lý Feedback</h2><span />
        </div>
      </header>
      <div className="pa-body">
        <div className="pa-stats">
          <div className="pa-card"><small>Điểm trung bình</small><strong>⭐ {avg}</strong></div>
          <div className="pa-card"><small>Số đánh giá</small><strong>{rv.length}</strong></div>
        </div>
        <h3>Đánh giá từ phụ huynh/học sinh</h3>
        {rv.length === 0 && <p className="pa-empty">Chưa có đánh giá nào.</p>}
        {rv.map((r, i) => (
          <div className="pa-card" key={i}>
            <strong>{r.user}</strong> <span>{"⭐".repeat(r.stars)}</span>
            <p>{r.text}</p>
            <div className="pa-mini">
              {flags.includes(key(r)) ? <span className="pa-badge gray">Đã báo Quản trị viên xem xét</span>
                : <button className="o" onClick={() => flag(r)}>Báo cáo đánh giá vi phạm</button>}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
