import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext.jsx";
import { getSessions, refresh, markDone, confirmSession, complain, resolveDispute, addReview, money, fmtDate, badgeCls, CONFIRM_MS } from "../bookings.js";

const TABS = ["Sắp diễn ra", "Chờ xác nhận", "Đã hoàn thành", "Khiếu nại"];

export default function Schedule() {
  const { user } = useAuth();
  const nav = useNavigate();
  const [, force] = useState(0);
  const re = () => force((x) => x + 1);
  const [tab, setTab] = useState(TABS[0]);
  const [panel, setPanel] = useState(null); // { id, kind: "complain" | "review" }
  const [text, setText] = useState("");
  const [stars, setStars] = useState(5);
  const [err, setErr] = useState("");

  refresh(user.phone); // tự xác nhận các buổi quá 24h không khiếu nại
  const all = getSessions(user.phone);
  const list = all.filter((s) => (tab === "Khiếu nại" ? ["Khiếu nại", "Đã hoàn tiền"].includes(s.status) : s.status === tab))
    .sort((a, b) => (a.date + a.slot).localeCompare(b.date + b.slot));

  const open = (id, kind) => { setPanel({ id, kind }); setText(""); setStars(5); setErr(""); };
  const submit = (s) => {
    if (panel.kind === "complain") {
      if (!text.trim()) return setErr("Vui lòng nhập lý do khiếu nại.");
      complain(s.id, text.trim());
    } else addReview(s.id, user.name, stars, text.trim());
    setPanel(null); re();
  };

  return (
    <>
      <header className="pa-header small">
        <div className="pa-header-row">
          <button className="pa-back light" onClick={() => nav("/parent/account")} aria-label="Quay lại">←</button>
          <h2>Lịch học</h2><span />
        </div>
      </header>
      <div className="pa-body">
        <div className="pa-pills">
          {TABS.map((t) => <button key={t} className={tab === t ? "on" : ""} onClick={() => { setTab(t); setPanel(null); }}>
            {t} ({all.filter((s) => (t === "Khiếu nại" ? ["Khiếu nại", "Đã hoàn tiền"].includes(s.status) : s.status === t)).length})</button>)}
        </div>
        {list.length === 0 && <p className="pa-empty">Chưa có buổi học nào ở mục này.</p>}
        {list.map((s) => (
          <div className="pa-card" key={s.id}>
            <div className="pa-class-top">
              <strong>{s.subject} • {s.tutorName}</strong>
              <span className={"pa-badge " + badgeCls(s.status)}>{s.status}</span>
            </div>
            <p>Buổi {s.idx}/{s.total} • {fmtDate(s.date)} • {s.slot}</p>
            <p>Học phí buổi: {money(s.amount)} (đã tạm giữ {money(s.held)})</p>
            {s.status === "Chờ xác nhận" && <p>⏱ Còn khoảng {Math.max(0, Math.ceil((s.doneAt + CONFIRM_MS - Date.now()) / 3600000))} giờ để xác nhận/khiếu nại, sau đó hệ thống tự xác nhận.</p>}
            {s.status === "Khiếu nại" && <p>Lý do: {s.reason} — khoản tiền đang bị đóng băng chờ Quản trị viên.</p>}
            {s.status === "Đã hoàn thành" && <p>Phí dịch vụ {money(s.fee)} • Gia sư nhận {money(s.net)}</p>}
            {s.status === "Đã hoàn tiền" && <p>Đã hoàn {money(s.held)} cho bạn.</p>}

            <div className="pa-mini">
              {s.status === "Sắp diễn ra" && <button className="d" onClick={() => { markDone(s.id); re(); }}>(Demo) Gia sư báo hoàn thành</button>}
              {s.status === "Chờ xác nhận" && <>
                <button className="g" onClick={() => { confirmSession(s.id); re(); }}>Xác nhận</button>
                <button className="r" onClick={() => open(s.id, "complain")}>Khiếu nại</button></>}
              {s.status === "Khiếu nại" && <>
                <button className="d" onClick={() => { resolveDispute(s.id, "refund"); re(); }}>(Demo QTV) Hoàn tiền</button>
                <button className="d" onClick={() => { resolveDispute(s.id, "release"); re(); }}>(Demo QTV) Giải ngân</button></>}
              {s.status === "Đã hoàn thành" && (s.reviewed ? <span className="pa-badge ok">Đã đánh giá</span> : <button onClick={() => open(s.id, "review")}>Đánh giá gia sư</button>)}
            </div>

            {panel?.id === s.id && (
              <div style={{ marginTop: 12 }}>
                {panel.kind === "review" && <div className="pa-stars">{[1, 2, 3, 4, 5].map((n) => <button key={n} className={n <= stars ? "on" : ""} onClick={() => setStars(n)}>★</button>)}</div>}
                <textarea className="pa-search" style={{ marginTop: 8 }} rows={3} value={text} onChange={(e) => setText(e.target.value)}
                  placeholder={panel.kind === "complain" ? "Mô tả sự cố (gia sư đến muộn, nghỉ không báo...)" : "Nhận xét về thái độ, chất lượng giảng dạy"} />
                {err && <p className="pa-error">{err}</p>}
                <div className="pa-mini"><button onClick={() => submit(s)}>Gửi</button><button className="o" onClick={() => setPanel(null)}>Hủy</button></div>
              </div>
            )}
          </div>
        ))}
      </div>
    </>
  );
}
