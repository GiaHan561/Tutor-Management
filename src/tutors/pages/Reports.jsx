import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTutor } from "../TutorAuth.jsx";
import { getProfile, myStudents, getReports, addReport } from "../tutorStore.js";

const thisMonth = () => new Date().toISOString().slice(0, 7);

export default function Reports() {
  const { user } = useTutor();
  const nav = useNavigate();
  const [, force] = useState(0);
  const students = myStudents(user);
  const [f, setF] = useState({ parentPhone: "", month: thisMonth(), content: "", strengths: "", improve: "", homework: "" });
  const [msg, setMsg] = useState(null);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = () => {
    const st = students.find((s) => s.phone === f.parentPhone);
    const err = addReport(user, getProfile(user), { ...f, subject: st?.subject || "" });
    if (err) return setMsg({ ok: false, text: err });
    setMsg({ ok: true, text: "Đã gửi báo cáo cho phụ huynh." });
    setF({ ...f, content: "", strengths: "", improve: "", homework: "" }); force((x) => x + 1);
  };

  return (
    <>
      <header className="pa-header small">
        <div className="pa-header-row">
          <button className="pa-back light" onClick={() => nav("/tutor/account")} aria-label="Quay lại">←</button>
          <h2>Báo cáo học tập</h2><span />
        </div>
      </header>
      <div className="pa-body">
        {students.length === 0 ? <p className="pa-empty">Bạn chưa có học viên nào (cần có lịch học được đặt với bạn).</p> : (
          <>
            <label className="pa-field">Học viên (phụ huynh)
              <select value={f.parentPhone} onChange={set("parentPhone")}><option value="">-- Chọn --</option>
                {students.map((s) => <option key={s.phone} value={s.phone}>{s.name} • {s.subject}</option>)}</select></label>
            <label className="pa-field">Tháng<input type="month" value={f.month} onChange={set("month")} /></label>
            <label className="pa-field">Nội dung đã học trong tháng (*)<textarea rows={3} value={f.content} onChange={set("content")} /></label>
            <label className="pa-field">Điểm mạnh<textarea rows={2} value={f.strengths} onChange={set("strengths")} /></label>
            <label className="pa-field">Điểm cần cải thiện<textarea rows={2} value={f.improve} onChange={set("improve")} /></label>
            <label className="pa-field">Bài tập về nhà<textarea rows={2} value={f.homework} onChange={set("homework")} /></label>
            {msg && <p className={msg.ok ? "pa-badge ok" : "pa-error"} style={{ display: "block", marginBottom: 8 }}>{msg.text}</p>}
            <button className="pa-btn" onClick={submit}>Gửi báo cáo</button>
          </>
        )}
        <h3>Báo cáo đã gửi</h3>
        {getReports(user.id).length === 0 && <p className="pa-empty">Chưa có báo cáo nào.</p>}
        {getReports(user.id).map((r) => (
          <div className="pa-card" key={r.id}>
            <div className="pa-class-top"><strong>{r.subject}</strong><span className="pa-badge">Tháng {r.month}</span></div>
            <p>{r.content}</p>
          </div>
        ))}
      </div>
    </>
  );
}
