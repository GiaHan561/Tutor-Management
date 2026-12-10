import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTutor } from "../TutorAuth.jsx";
import { allClasses, myStatus, leaves, requestLeave, adminLeave, tBadge } from "../tutorStore.js";
import { todayISO, fmtDate } from "../../parents/bookings.js";

export default function Leave() {
  const { user } = useTutor();
  const nav = useNavigate();
  const [, force] = useState(0);
  const re = () => force((x) => x + 1);
  const [tab, setTab] = useState("Xin nghỉ phép");
  const [f, setF] = useState({ from: todayISO(), to: todayISO(), reason: "", classKey: "" });
  const [err, setErr] = useState("");
  const mine = allClasses().filter((c) => myStatus(c, user) === "Đã chấp nhận");
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = () => {
    if (!f.reason.trim()) return setErr("Vui lòng nhập lý do.");
    if (tab === "Xin nghỉ phép") {
      if (f.from < todayISO() || f.to < f.from) return setErr("Khoảng ngày nghỉ không hợp lệ.");
      requestLeave(user, { type: tab, from: f.from, to: f.to, reason: f.reason.trim() });
    } else {
      const c = mine.find((x) => x.phone + "|" + x.id === f.classKey);
      if (!c) return setErr("Vui lòng chọn lớp muốn hủy chủ nhiệm.");
      requestLeave(user, { type: tab, classId: c.id, classPhone: c.phone, reason: f.reason.trim() });
    }
    setErr(""); setF({ ...f, reason: "", classKey: "" }); re();
  };

  return (
    <>
      <header className="pa-header small">
        <div className="pa-header-row">
          <button className="pa-back light" onClick={() => nav("/tutor/account")} aria-label="Quay lại">←</button>
          <h2>Nghỉ phép / Hủy chủ nhiệm</h2><span />
        </div>
      </header>
      <div className="pa-body">
        <div className="pa-seg">{["Xin nghỉ phép", "Hủy chủ nhiệm"].map((t) => <button key={t} className={tab === t ? "on" : ""} onClick={() => { setTab(t); setErr(""); }}>{t}</button>)}</div>
        {tab === "Xin nghỉ phép" ? (
          <div className="pa-two">
            <label className="pa-field">Từ ngày<input type="date" min={todayISO()} value={f.from} onChange={set("from")} /></label>
            <label className="pa-field">Đến ngày<input type="date" min={f.from} value={f.to} onChange={set("to")} /></label>
          </div>
        ) : (
          <label className="pa-field">Lớp
            <select value={f.classKey} onChange={set("classKey")}>
              <option value="">-- Chọn lớp đang chủ nhiệm --</option>
              {mine.map((c) => <option key={c.phone + c.id} value={c.phone + "|" + c.id}>{c.id} • {c.subject} - {c.grade}</option>)}
            </select>
          </label>
        )}
        <label className="pa-field">Lý do<textarea rows={3} value={f.reason} onChange={set("reason")} /></label>
        <p className="tu-note">Khi đơn nghỉ phép được duyệt, các buổi dạy trong khoảng ngày nghỉ sẽ bị hủy và hoàn tiền cho phụ huynh.</p>
        {err && <p className="pa-error">{err}</p>}
        <button className="pa-btn" onClick={submit}>Gửi đơn</button>

        <h3>Đơn đã gửi</h3>
        {leaves(user.id).length === 0 && <p className="pa-empty">Chưa có đơn nào.</p>}
        {leaves(user.id).map((l) => (
          <div className="pa-card" key={l.id}>
            <div className="pa-class-top"><strong>{l.type}</strong><span className={"pa-badge " + tBadge(l.status)}>{l.status}</span></div>
            <p>{l.type === "Xin nghỉ phép" ? `${fmtDate(l.from)} → ${fmtDate(l.to)}` : `Lớp ${l.classId}`} • {l.reason}</p>
            {l.status === "Chờ duyệt" && <div className="pa-mini">
              <button className="d" onClick={() => { adminLeave(user, l, true); re(); }}>(Demo QTV) Duyệt</button>
              <button className="d" onClick={() => { adminLeave(user, l, false); re(); }}>(Demo QTV) Từ chối</button></div>}
          </div>
        ))}
      </div>
    </>
  );
}
