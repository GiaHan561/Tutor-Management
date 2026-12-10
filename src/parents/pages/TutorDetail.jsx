import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { TUTORS } from "../data.js";
import { getReviews, money } from "../bookings.js";

export default function TutorDetail() {
  const { id } = useParams();
  const nav = useNavigate();
  const [tab, setTab] = useState("Thông tin");
  const [more, setMore] = useState(false);
  const t = TUTORS.find((x) => x.id === +id);

  if (!t) return (
    <div className="pa-body">
      <p className="pa-empty">Gia sư không tồn tại hoặc không còn khả dụng.</p>
      <button className="pa-btn" onClick={() => nav(-1)}>Quay lại</button>
    </div>
  );
  const rv = getReviews(t.id);
  const avg = rv.length ? (rv.reduce((a, r) => a + r.stars, 0) / rv.length).toFixed(1) : "Mới";
  const rows = [["Giới tính", t.gender], ["Môn dạy", t.subject], ["Hình thức dạy", t.modes], ["Chức vụ", t.role], ["Đơn vị", t.school]];

  return (
    <>
      <header className="pa-header center">
        <button className="pa-back light abs" onClick={() => nav(-1)} aria-label="Quay lại">←</button>
        <div className="pa-avatar big">{t.name.split(" ").pop()[0]}</div>
        <h2>{t.name}</h2>
        <small>ID: {t.id} • ⭐ {avg} ({rv.length} đánh giá)</small>
      </header>
      <div className="pa-body">
        <div className="pa-pills">
          {["Thông tin", "Đánh giá"].map((x) => <button key={x} className={tab === x ? "on" : ""} onClick={() => setTab(x)}>{x}</button>)}
        </div>
        {tab === "Thông tin" ? (
          <>
            <div className="pa-card pa-info">
              {rows.map(([k, v]) => <p key={k}><span>{k}</span>{v}</p>)}
              <p><span>Học phí</span><strong>{money(t.fee)}/buổi</strong></p>
              {more && <p><span>Khu vực</span>{t.area}</p>}
              <button className="pa-link" onClick={() => setMore(!more)}>{more ? "Thu gọn ▲" : "Xem thêm ▼"}</button>
            </div>
            <h3>Tự giới thiệu</h3>
            <div className="pa-card"><p>{t.intro}</p></div>
          </>
        ) : rv.map((r, i) => (
          <div className="pa-card" key={i}><strong>{r.user}</strong> <span>{"⭐".repeat(r.stars)}</span><p>{r.text}</p></div>
        ))}
      </div>
      <div className="pa-actions">
        <Link className="pa-btn outline" to={`/parent/create?subject=${encodeURIComponent(t.subject)}&tutor=${t.id}`}>Mời dạy</Link>
        <Link className="pa-btn" to={`/parent/book/${t.id}`}>Đặt lịch học</Link>
      </div>
    </>
  );
}
