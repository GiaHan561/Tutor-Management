import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTutor } from "../TutorAuth.jsx";
import { SUBJECTS, GRADES } from "../../parents/data.js";
import { getProfile, allClasses, applyClass, myStatus, MAX_APPLY } from "../tutorStore.js";
import { money } from "../../parents/bookings.js";

export default function Jobs() {
  const { user } = useTutor();
  const nav = useNavigate();
  const p = getProfile(user);
  const [f, setF] = useState({ q: "", subject: "", grade: "", mode: "" });
  const [open, setOpen] = useState(null);
  const [fee, setFee] = useState("");
  const [intro, setIntro] = useState("");
  const [msg, setMsg] = useState(null);
  const [, force] = useState(0);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const list = allClasses().filter((c) => c.status === "Đã duyệt" && (!c.tutorId || c.tutorId === user.id) &&
    (!f.subject || c.subject === f.subject) && (!f.grade || c.grade === f.grade) && (!f.mode || c.mode === f.mode) &&
    `${c.subject} ${c.grade} ${c.id} ${c.detail || ""}`.toLowerCase().includes(f.q.toLowerCase()));

  const toggle = (c) => {
    setMsg(null); setIntro("");
    setFee(p.subjects.find((s) => s.subject === c.subject)?.fee || "");
    setOpen(open === c.id ? null : c.id);
  };
  const apply = (c) => {
    const err = applyClass(user, p, c, fee, intro.trim());
    setMsg(err ? { ok: false, text: err } : { ok: true, text: "Đã gửi đơn ứng tuyển! Theo dõi ở mục Quản lý." });
    force((x) => x + 1);
  };

  return (
    <>
      <header className="pa-header small">
        <div className="pa-header-row">
          <button className="pa-back light" onClick={() => nav("/tutor")} aria-label="Quay lại">←</button>
          <h2>Tìm lớp dạy</h2><span />
        </div>
        <input className="pa-search" placeholder="Tìm theo môn, lớp, mã lớp..." value={f.q} onChange={set("q")} />
      </header>
      <div className="pa-body">
        <div className="pa-two">
          <select className="pa-search" style={{ marginTop: 0 }} value={f.subject} onChange={set("subject")}>
            <option value="">Mọi môn</option>{SUBJECTS.map((s) => <option key={s.key}>{s.key}</option>)}
          </select>
          <select className="pa-search" style={{ marginTop: 0 }} value={f.grade} onChange={set("grade")}>
            <option value="">Mọi lớp</option>{GRADES.map((g) => <option key={g}>{g}</option>)}
          </select>
        </div>
        <select className="pa-search" style={{ margin: "10px 0 14px" }} value={f.mode} onChange={set("mode")}>
          <option value="">Mọi hình thức</option><option>Online</option><option>Trực tiếp tại nhà</option>
        </select>
        {list.length === 0 && <p className="pa-empty">Hiện chưa có yêu cầu phù hợp (chỉ hiển thị các yêu cầu đã được duyệt và còn hiệu lực).</p>}
        {list.map((c) => {
          const mine = (c.applicants || []).find((a) => a.tutorId === user.id);
          const st = myStatus(c, user);
          return (
            <div className="pa-card" key={c.id}>
              <button className="pa-row" style={{ display: "block", textAlign: "left", padding: 0, background: "none" }} onClick={() => toggle(c)}>
                <div className="pa-class-top"><strong>{c.subject} - {c.grade}</strong><span className="pa-badge">{(c.applicants || []).length}/{MAX_APPLY} ứng tuyển</span></div>
                <p>Mã lớp: {c.id} • {c.mode} • {c.perWeek} buổi/tuần • {c.minutes} phút/buổi</p>
              </button>
              {open === c.id && (
                <div style={{ marginTop: 10 }}>
                  <p>Mục tiêu: {c.goal || "—"}</p>
                  <p>Yêu cầu gia sư: {c.gender} • {c.tutorRole}{c.detail ? ` • ${c.detail}` : ""}</p>
                  {mine || st === "Lời mời" ? (
                    <p className="pa-badge ok" style={{ display: "inline-block", marginTop: 8 }}>{st === "Lời mời" ? "Phụ huynh đã mời bạn - xem ở mục Quản lý" : `Đã ứng tuyển • ${mine.status}`}</p>
                  ) : (
                    <>
                      <label className="pa-field" style={{ marginTop: 10 }}>Học phí đề xuất (nghìn đồng/buổi)
                        <input type="number" value={fee} onChange={(e) => setFee(e.target.value)} />
                      </label>
                      <label className="pa-field">Giới thiệu bản thân
                        <textarea rows={3} value={intro} onChange={(e) => setIntro(e.target.value)} placeholder="Kinh nghiệm, phương pháp dạy..." />
                      </label>
                      {fee > 0 && <small>Đề xuất: {money(+fee)}/buổi</small>}
                      <button className="pa-btn" onClick={() => apply(c)}>Ứng tuyển</button>
                    </>
                  )}
                  {msg && <p className={msg.ok ? "pa-badge ok" : "pa-error"} style={{ marginTop: 8 }}>{msg.text}</p>}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </>
  );
}
