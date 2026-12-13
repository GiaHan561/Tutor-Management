import { useState } from "react";
import { useAdmin } from "../AdminAuth.jsx";
import Head from "../Head.jsx";
import { tutorRows, parentRows, setLock, decideTutor, createUser, can, downloadCSV } from "../adminStore.js";

export default function Users({ kind }) {
  const { admin } = useAdmin();
  const isT = kind === "tutor";
  const [tab, setTab] = useState("Tất cả");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(null);
  const [adding, setAdding] = useState(false);
  const [f, setF] = useState({ name: "", email: "", phone: "", password: "", role: "Phụ huynh" });
  const [msg, setMsg] = useState(null);
  const [, force] = useState(0);
  const re = () => force((x) => x + 1);
  const rows = isT ? tutorRows() : parentRows();
  const n = (s) => rows.filter((r) => r.state === s).length;
  const tabs = isT ? ["Tất cả", "Hoạt động", "Chờ duyệt", "Tạm khóa"] : ["Tất cả", "Hoạt động", "Tạm khóa"];
  const list = rows.filter((r) => (tab === "Tất cả" || (tab === "Tạm khóa" ? r.state === "Đã khóa" : r.state === tab)) && `${r.name} ${r.phone} ${r.email} ${r.sub}`.toLowerCase().includes(q.toLowerCase()));
  const manage = can(admin, "manage"), approve = can(admin, "approve");
  const exp = () => downloadCSV(isT ? "danh-sach-gia-su.csv" : "danh-sach-phu-huynh.csv", [["ID", "Họ tên", "SĐT", "Email", "Trạng thái", "Thông tin"], ...rows.map((r) => [r.id, r.name, r.phone, r.email, r.state, r.sub])]);
  const create = () => {
    const e = createUser(admin, kind, f);
    if (e) return setMsg({ ok: false, text: e });
    setMsg({ ok: true, text: "Đã tạo tài khoản." }); setF({ ...f, name: "", email: "", phone: "", password: "" }); re();
  };
  const lock = (r, on) => { if (confirm(`${on ? "Khóa" : "Mở khóa"} tài khoản ${r.name}?`)) { setLock(admin, isT ? "t" : "p", r.id, on, `${r.name} (${r.id})`); re(); } };
  const reject = (r) => { const why = prompt("Nhập lý do từ chối:"); if (why && why.trim()) { decideTutor(admin, r.acc, false, why.trim()); re(); } };

  return (
    <>
      <Head title={isT ? "QUẢN LÝ GIA SƯ" : "QUẢN LÝ HỌC SINH/PH"}>
        <small>Tổng: {rows.length} | Đang hoạt động: {n("Hoạt động")} | {isT ? `Chờ duyệt: ${n("Chờ duyệt")}` : `Đã khóa: ${n("Đã khóa")}`}</small>
      </Head>
      <div className="pa-body">
        <input className="pa-search" style={{ marginTop: 0, marginBottom: 12, border: "1.5px solid #e2e8f0" }} placeholder="Tìm theo Tên, SĐT, Môn dạy..." value={q} onChange={(e) => setQ(e.target.value)} />
        <div className="pa-pills">{tabs.map((t) => <button key={t} className={tab === t ? "on" : ""} onClick={() => setTab(t)}>{t}</button>)}</div>
        <div className="pa-mini" style={{ marginTop: 0, marginBottom: 12 }}>
          {manage && <button onClick={() => setAdding(!adding)}>{isT ? "+ Thêm gia sư mới" : "+ Thêm tài khoản"}</button>}
          <button className="o" onClick={exp}>Xuất danh sách (Excel)</button>
        </div>
        {adding && (
          <div className="pa-card">
            <label className="pa-field">Họ và tên<input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></label>
            {isT ? <label className="pa-field">Email<input value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></label>
              : <label className="pa-field">Vai trò<select value={f.role} onChange={(e) => setF({ ...f, role: e.target.value })}><option>Phụ huynh</option><option>Học sinh</option></select></label>}
            <label className="pa-field">Số điện thoại<input inputMode="numeric" maxLength={10} value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value.replace(/\D/g, "") })} /></label>
            <label className="pa-field">Mật khẩu<input type="password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} /></label>
            {msg && <p className={msg.ok ? "pa-badge ok" : "pa-error"} style={{ display: "block", marginBottom: 8 }}>{msg.text}</p>}
            <button className="pa-btn" onClick={create}>Tạo tài khoản</button>
          </div>
        )}
        {list.length === 0 && <p className="pa-empty">Không có tài khoản phù hợp.</p>}
        {list.map((r) => (
          <div className="pa-card" key={r.id}>
            <div className="pa-class-top">
              <strong>{r.name} (ID: {isT ? "#GS" + String(r.id).padStart(4, "0") : r.id})</strong>
              <span className={"pa-badge " + (r.state === "Hoạt động" ? "ok" : r.state === "Đã khóa" ? "red" : "")}>{r.state}</span>
            </div>
            <p>{r.sub} • SĐT: {r.phone}</p>
            {open === r.id && (isT
              ? <><p>Email: {r.email} • Trường: {r.p.school || "—"} • Vai trò: {r.p.role}</p><p>Môn: {r.p.subjects.filter((s) => s.subject).map((s) => `${s.subject} ${s.grade} (${s.fee}k)`).join("; ") || "—"}</p><p>Hồ sơ: {r.p.status}{r.p.rejectReason ? ` (${r.p.rejectReason})` : ""}</p></>
              : <p>Vai trò: {r.u.role}</p>)}
            <div className="pa-mini">
              <button className="o" onClick={() => setOpen(open === r.id ? null : r.id)}>{open === r.id ? "Thu gọn" : "Chi tiết"}</button>
              {isT && r.state === "Chờ duyệt" && approve && <><button className="g" onClick={() => { decideTutor(admin, r.acc, true); re(); }}>Duyệt ngay</button><button className="r" onClick={() => reject(r)}>Từ chối</button></>}
              {manage && (r.state === "Đã khóa" ? <button className="g" onClick={() => lock(r, false)}>Mở khóa</button> : <button className="r" onClick={() => lock(r, true)}>Khóa</button>)}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
