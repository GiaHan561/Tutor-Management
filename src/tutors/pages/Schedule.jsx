import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTutor } from "../TutorAuth.jsx";
import { parentName, tBadge } from "../tutorStore.js";
import { getFee, getTutorSessions, refresh, markDone, tutorStart, tutorCancelSession, tutorRescheduleSession, SLOTS, todayISO, addDays, money, fmtDate, NOTICE_H } from "../../parents/bookings.js";

const TABS = ["Lịch dạy", "Chờ xác nhận", "Lịch sử"];
const RANGES = [["all", "Tất cả"], ["day", "Hôm nay"], ["week", "7 ngày"], ["month", "30 ngày"]];

export default function Schedule() {
  const { user } = useTutor();
  const nav = useNavigate();
  const [, force] = useState(0);
  const re = () => force((x) => x + 1);
  const [tab, setTab] = useState(TABS[0]);
  const [rg, setRg] = useState("all");
  const [panel, setPanel] = useState(null); // { id, kind: "cancel" | "move" }
  const [reason, setReason] = useState("");
  const [nd, setNd] = useState(todayISO());
  const [ns, setNs] = useState("");
  const [msg, setMsg] = useState(null);

  refresh();
  const ss = getTutorSessions(user.id).sort((a, b) => (a.date + a.slot).localeCompare(b.date + b.slot));
  const days = { day: 0, week: 7, month: 30 }[rg];
  const inRange = (s) => rg === "all" || (s.date >= todayISO() && s.date <= addDays(todayISO(), days));
  const list = tab === "Lịch dạy" ? ss.filter((s) => s.status === "Sắp diễn ra" && inRange(s))
    : tab === "Chờ xác nhận" ? ss.filter((s) => s.status === "Chờ xác nhận")
    : ss.filter((s) => ["Đã hoàn thành", "Khiếu nại", "Đã hoàn tiền"].includes(s.status)).reverse();

  const run = (r, okText) => { setMsg(r.error ? { ok: false, text: r.error } : { ok: true, text: okText }); if (!r.error) setPanel(null); re(); };
  const finish = (s) => {
    if (!s.startedAt) return setMsg({ ok: false, text: "Hãy bấm \"Bắt đầu buổi học\" trước khi báo hoàn thành." });
    markDone(s.id); setMsg({ ok: true, text: "Đã báo hoàn thành. Phụ huynh có 24 giờ để xác nhận hoặc khiếu nại." }); re();
  };
  const open = (id, kind) => { setPanel({ id, kind }); setReason(""); setNs(""); setMsg(null); };

  return (
    <>
      <header className="pa-header small">
        <div className="pa-header-row">
          <button className="pa-back light" onClick={() => nav("/tutor")} aria-label="Quay lại">←</button>
          <h2>Lịch dạy</h2><span />
        </div>
      </header>
      <div className="pa-body">
        <div className="pa-pills">{TABS.map((t) => <button key={t} className={tab === t ? "on" : ""} onClick={() => { setTab(t); setPanel(null); setMsg(null); }}>{t}</button>)}</div>
        {tab === "Lịch dạy" && (
          <div className="pa-pills">{RANGES.map(([k, l]) => <button key={k} className={rg === k ? "on" : ""} onClick={() => setRg(k)}>{l}</button>)}</div>
        )}
        {msg && <p className={msg.ok ? "pa-badge ok" : "pa-error"} style={{ display: "block", marginBottom: 12 }}>{msg.text}</p>}
        {list.length === 0 && <p className="pa-empty">Không có buổi học nào ở mục này.</p>}
        {list.map((s) => (
          <div className="pa-card" key={s.id}>
            <div className="pa-class-top"><strong>{s.subject} • {parentName(s.phone)}</strong><span className={"pa-badge " + tBadge(s.status)}>{s.status}</span></div>
            <p>Buổi {s.idx}/{s.total} • {fmtDate(s.date)} • {s.slot}</p>
            <p>Thực nhận dự kiến: {money(s.net ?? s.amount * (1 - getFee()))}{s.startedAt && !s.doneAt ? " • Đang dạy" : ""}</p>
            {s.startedAt && s.doneAt && <p>Thời gian thực tế: {Math.max(1, Math.round((s.doneAt - s.startedAt) / 60000))} phút</p>}
            {s.status === "Khiếu nại" && <p>Phụ huynh khiếu nại: {s.reason}</p>}
            {s.cancelReason && <p>Đã hủy bởi {s.cancelledBy}: {s.cancelReason}</p>}
            {s.status === "Sắp diễn ra" && (
              <div className="pa-mini">
                {!s.startedAt ? <button className="g" onClick={() => run(tutorStart(s.id), "Đã bắt đầu buổi học.")}>Bắt đầu buổi học</button>
                  : <button className="g" onClick={() => finish(s)}>Báo hoàn thành</button>}
                {!s.startedAt && <><button className="o" onClick={() => open(s.id, "move")}>Đổi lịch</button>
                  <button className="r" onClick={() => open(s.id, "cancel")}>Hủy buổi</button></>}
              </div>
            )}
            {panel?.id === s.id && (
              <div style={{ marginTop: 12 }}>
                <p className="tu-note">Đổi/hủy phải báo trước tối thiểu {NOTICE_H} giờ. Hủy buổi sẽ hoàn tiền cho phụ huynh.</p>
                {panel.kind === "cancel" ? (
                  <textarea className="pa-search" rows={2} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Lý do hủy buổi" />
                ) : (
                  <>
                    <input className="pa-search" type="date" min={todayISO()} value={nd} onChange={(e) => { setNd(e.target.value); setNs(""); }} />
                    <div className="pa-slots" style={{ marginTop: 8 }}>{SLOTS.map((x) => <button key={x} className={"pa-slot" + (ns === x ? " on" : "")} onClick={() => setNs(x)}>{x}</button>)}</div>
                  </>
                )}
                <div className="pa-mini">
                  <button onClick={() => panel.kind === "cancel"
                    ? (reason.trim() ? run(tutorCancelSession(s.id, reason.trim()), "Đã hủy buổi học và hoàn tiền cho phụ huynh.") : setMsg({ ok: false, text: "Vui lòng nhập lý do hủy." }))
                    : run(tutorRescheduleSession(s.id, nd, ns), "Đã đổi lịch, phụ huynh đã được thông báo.")}>Xác nhận</button>
                  <button className="o" onClick={() => setPanel(null)}>Đóng</button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </>
  );
}
