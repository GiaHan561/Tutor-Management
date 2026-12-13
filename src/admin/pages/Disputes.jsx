import { useState } from "react";
import { useAdmin } from "../AdminAuth.jsx";
import Head from "../Head.jsx";
import { disputes, flaggedReviews, dismissFlag, removeReview, logAct, can } from "../adminStore.js";
import { resolveDispute, refresh, money, fmtDate } from "../../parents/bookings.js";
import { parentName } from "../../tutors/tutorStore.js";

export default function Disputes() {
  const { admin } = useAdmin();
  const [tab, setTab] = useState("Khiếu nại buổi học");
  const [, force] = useState(0);
  const re = () => force((x) => x + 1);
  refresh();
  const ds = disputes(), fl = flaggedReviews();
  const decide = (s, d) => {
    if (!confirm(d === "refund" ? "Hoàn tiền cho phụ huynh?" : "Giải ngân cho gia sư?")) return;
    resolveDispute(s.id, d); logAct(admin, `Khiếu nại buổi ${s.id}: ${d === "refund" ? "hoàn tiền phụ huynh" : "giải ngân gia sư"}`); re();
  };

  return (
    <>
      <Head title="Khiếu nại & phản hồi" />
      <div className="pa-body">
        <div className="pa-pills">{[`Khiếu nại buổi học`, `Đánh giá bị báo cáo`].map((t) => <button key={t} className={tab === t ? "on" : ""} onClick={() => setTab(t)}>{t} ({t.startsWith("Khiếu") ? ds.length : fl.length})</button>)}</div>
        {tab === "Khiếu nại buổi học" ? (
          !can(admin, "finance") ? <p className="pa-empty">Bạn không có quyền xử lý khiếu nại liên quan đến tiền.</p> : <>
            {ds.length === 0 && <p className="pa-empty">Không có khiếu nại nào đang chờ.</p>}
            {ds.map((s) => (
              <div className="pa-card" key={s.id}>
                <div className="pa-class-top"><strong>{s.subject} • {s.tutorName}</strong><span className="pa-badge red">Đóng băng</span></div>
                <p>Phụ huynh: {parentName(s.phone)} • Buổi {s.idx}/{s.total} • {fmtDate(s.date)} {s.slot}</p>
                <p>Khoản tiền đóng băng: {money(s.held)} • Học phí buổi: {money(s.amount)}</p>
                <p>Lý do khiếu nại: {s.reason}</p>
                <div className="pa-mini">
                  <button className="r" onClick={() => decide(s, "refund")}>Hoàn tiền phụ huynh</button>
                  <button className="g" onClick={() => decide(s, "release")}>Giải ngân gia sư</button>
                </div>
              </div>
            ))}
          </>
        ) : (
          !can(admin, "manage") ? <p className="pa-empty">Bạn không có quyền xử lý đánh giá.</p> : <>
            {fl.length === 0 && <p className="pa-empty">Chưa có đánh giá nào bị báo cáo.</p>}
            {fl.map((f) => (
              <div className="pa-card" key={f.key}>
                <strong>{f.user}</strong> <span className="pa-badge">Gia sư ID {f.tid}</span>
                <p>{f.text}</p>
                <div className="pa-mini">
                  <button className="r" onClick={() => { removeReview(admin, f); re(); }}>Gỡ đánh giá</button>
                  <button className="o" onClick={() => { dismissFlag(f.key); logAct(admin, `Bỏ qua báo cáo đánh giá của "${f.user}"`); re(); }}>Giữ lại</button>
                </div>
              </div>
            ))}
          </>
        )}
      </div>
    </>
  );
}
