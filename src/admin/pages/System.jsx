import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAdmin } from "../AdminAuth.jsx";
import { tutorRows, parentRows, financeSummary, createUser, can, downloadCSV, series } from "../adminStore.js";
import { allClasses } from "../../tutors/tutorStore.js";
import { money } from "../../parents/bookings.js";

export default function System() {
  const { admin } = useAdmin();
  const nav = useNavigate();
  const [q, setQ] = useState("");
  const [adding, setAdding] = useState(false);
  const [f, setF] = useState({ kind: "tutor", name: "", email: "", phone: "", password: "", role: "Phụ huynh" });
  const [msg, setMsg] = useState(null);
  const [, force] = useState(0);
  const tutors = tutorRows(), pars = parentRows(), classes = allClasses(), fin = financeSummary();
  const s = q.trim().toLowerCase();
  const hit = (t) => t.toLowerCase().includes(s);
  const found = s ? [
    ...tutors.filter((r) => hit(`${r.name} ${r.phone} ${r.email} ${r.sub}`)).map((r) => ["Gia sư", `${r.name} • ${r.state}`, "/admin/tutors"]),
    ...pars.filter((r) => hit(`${r.name} ${r.phone}`)).map((r) => ["HS/PH", `${r.name} • ${r.phone}`, "/admin/parents"]),
    ...classes.filter((c) => hit(`${c.id} ${c.subject} ${c.student}`)).map((c) => ["Lớp học", `${c.id} • ${c.subject} ${c.grade} • ${c.status}`, "/admin/classes"]),
  ] : [];
  const cards = [
    ["Quản lý Gia sư", `${tutors.length} gia sư`, "/admin/tutors", { background: "#fff", border: "2px solid #2563eb", color: "#17345e" }],
    ["Quản lý Học sinh/PH", `${pars.length} tài khoản`, "/admin/parents", { background: "#1e3a8a", color: "#fff" }],
    ["Quản lý Lớp học", `${classes.length} lớp`, "/admin/classes", { background: "#f59e0b", color: "#fff" }],
    ["Quản lý Giao dịch", money(fin.collected), "/admin/transactions", { background: "#2563eb", color: "#fff" }],
  ];
  const exportRevenue = () => downloadCSV("bao-cao-doanh-thu.csv", [["Kỳ", "Doanh thu buổi học (VNĐ)", "Phí dịch vụ (VNĐ)", "Số buổi", "Người dùng mới", "Yêu cầu mới", "Kết nối thành công"],
    ...series("month").map((r) => [r.label, r.gmv * 1000, r.fee * 1000, r.sessions, r.users, r.requests, r.connections])]);
  const create = () => {
    const e = createUser(admin, f.kind, f);
    if (e) return setMsg({ ok: false, text: e });
    setMsg({ ok: true, text: "Đã tạo tài khoản." }); setF({ ...f, name: "", email: "", phone: "", password: "" }); force((x) => x + 1);
  };
  const rows = [
    can(admin, "manage") && ["➕", "Thêm tài khoản Gia sư / Phụ huynh mới", () => setAdding(!adding)],
    can(admin, "finance") && ["📈", "Xuất báo cáo doanh thu (Excel)", exportRevenue],
    can(admin, "finance") && ["⚙️", "Cấu hình mức phí hoa hồng", () => nav("/admin/settings")],
    can(admin, "manage") && ["🗂️", "Quản lý danh mục", () => nav("/admin/categories")],
    can(admin, "manage") && ["🔗", "Quản lý kết nối & mời dạy", () => nav("/admin/classes")],
    ["⚖️", "Khiếu nại & phản hồi", () => nav("/admin/disputes")],
    ["📊", "Báo cáo & thống kê", () => nav("/admin/stats")],
  ].filter(Boolean);

  return (
    <>
      <header className="pa-header small">
        <h2>Quản lý hệ thống</h2>
        <input className="pa-search" placeholder="Tìm kiếm Gia sư, Học sinh, Lớp học..." value={q} onChange={(e) => setQ(e.target.value)} />
      </header>
      <div className="pa-body">
        {s ? (
          <>
            <h3>Kết quả ({found.length})</h3>
            {found.length === 0 && <p className="pa-empty">Không tìm thấy kết quả phù hợp.</p>}
            {found.map(([k, t, to], i) => <button key={i} className="pa-card pa-row" onClick={() => nav(to)}><span className="pa-badge">{k}</span>{t}<em>›</em></button>)}
          </>
        ) : (
          <>
            <div className="pa-two">
              {cards.map(([t, v, to, st]) => (
                <button key={t} onClick={() => nav(to)} style={{ ...st, padding: 16, borderRadius: 16, textAlign: "left", cursor: "pointer", border: st.border || "none" }}>
                  <small style={{ opacity: 0.85 }}>{t}</small><div style={{ fontSize: 17, fontWeight: 800, marginTop: 6 }}>{v}</div>
                </button>
              ))}
            </div>
            <h3>Thao tác nhanh</h3>
            {rows.map(([i, l, fn]) => <button key={l} className="pa-card pa-row" onClick={fn}><span>{i}</span>{l}<em>›</em></button>)}
            {adding && (
              <div className="pa-card">
                <div className="pa-seg">{[["tutor", "Gia sư"], ["parent", "Phụ huynh/HS"]].map(([k, l]) => <button key={k} className={f.kind === k ? "on" : ""} onClick={() => setF({ ...f, kind: k })}>{l}</button>)}</div>
                <label className="pa-field">Họ và tên<input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></label>
                {f.kind === "tutor" ? <label className="pa-field">Email<input value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></label>
                  : <label className="pa-field">Vai trò<select value={f.role} onChange={(e) => setF({ ...f, role: e.target.value })}><option>Phụ huynh</option><option>Học sinh</option></select></label>}
                <label className="pa-field">Số điện thoại<input inputMode="numeric" maxLength={10} value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value.replace(/\D/g, "") })} /></label>
                <label className="pa-field">Mật khẩu<input type="password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} /></label>
                {msg && <p className={msg.ok ? "pa-badge ok" : "pa-error"} style={{ display: "block", marginBottom: 8 }}>{msg.text}</p>}
                <button className="pa-btn" onClick={create}>Tạo tài khoản</button>
              </div>
            )}
          </>
        )}
      </div>
    </>
  );
}
