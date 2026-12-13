import { useState } from "react";
import { useAdmin } from "../AdminAuth.jsx";
import Head from "../Head.jsx";
import { stageOf, assignTutor, can } from "../adminStore.js";
import { allClasses } from "../../tutors/tutorStore.js";
import { TUTORS } from "../../parents/data.js";

const STAGES = ["Tất cả", "Chờ duyệt", "Đang tuyển", "Đã mời gia sư", "Đã có gia sư", "Đã có lịch học", "Từ chối"];

export default function Connections() {
  const { admin } = useAdmin();
  const [tab, setTab] = useState("Tất cả");
  const [q, setQ] = useState("");
  const [sel, setSel] = useState({});
  const [, force] = useState(0);
  const tutors = [...new Map(TUTORS.map((t) => [t.id, t])).values()];
  const list = allClasses().map((c) => ({ c, st: stageOf(c) })).filter(({ c, st }) => (tab === "Tất cả" || st === tab) && `${c.id} ${c.subject} ${c.student}`.toLowerCase().includes(q.toLowerCase()));

  return (
    <>
      <Head title="Kết nối & mời dạy"><input className="pa-search" placeholder="Tìm mã lớp, môn, học sinh..." value={q} onChange={(e) => setQ(e.target.value)} /></Head>
      <div className="pa-body">
        <div className="pa-pills">{STAGES.map((s) => <button key={s} className={tab === s ? "on" : ""} onClick={() => setTab(s)}>{s}</button>)}</div>
        {list.length === 0 && <p className="pa-empty">Không có lớp nào ở trạng thái này.</p>}
        {list.map(({ c, st }) => (
          <div className="pa-card" key={c.phone + c.id}>
            <div className="pa-class-top"><strong>{c.subject} - {c.grade}</strong><span className={"pa-badge " + (st === "Đã có lịch học" ? "ok" : st === "Từ chối" ? "red" : "")}>{st}</span></div>
            <p>Mã lớp: {c.id} • Học sinh: {c.student} • {c.mode}</p>
            <p>Ứng tuyển: {(c.applicants || []).length} • Gia sư: {c.tutorId ? `ID ${c.tutorId}` : "chưa có"}</p>
            {can(admin, "manage") && c.status === "Đã duyệt" && (
              <div className="pa-two" style={{ marginTop: 8 }}>
                <select className="pa-search" style={{ marginTop: 0 }} value={sel[c.id] || ""} onChange={(e) => setSel({ ...sel, [c.id]: e.target.value })}>
                  <option value="">-- Chọn gia sư --</option>{tutors.map((t) => <option key={t.id} value={t.id}>{t.name} (ID {t.id}) - {t.subject}</option>)}
                </select>
                <button className="pa-btn sm" onClick={() => { if (sel[c.id]) { assignTutor(admin, c, +sel[c.id]); force((x) => x + 1); } }}>Mời dạy</button>
              </div>
            )}
          </div>
        ))}
      </div>
    </>
  );
}
