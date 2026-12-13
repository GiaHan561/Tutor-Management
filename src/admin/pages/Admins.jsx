import { useState } from "react";
import { useAdmin } from "../AdminAuth.jsx";
import Head from "../Head.jsx";
import { admins, ROLES, can, addAdmin, setAdminRole, removeAdmin } from "../adminStore.js";

const DESC = { "Super Admin": "Toàn quyền", "Kiểm duyệt": "Duyệt hồ sơ/lớp/nghỉ phép, quản lý người dùng, danh mục", "Kế toán": "Rút tiền, khiếu nại, giao dịch, phí, thống kê" };

export default function Admins() {
  const { admin } = useAdmin();
  const [f, setF] = useState({ name: "", email: "", password: "", role: "Kiểm duyệt" });
  const [msg, setMsg] = useState(null);
  const [, force] = useState(0);
  const re = () => force((x) => x + 1);
  if (!can(admin, "super")) return <><Head title="Phân quyền" to="/admin/account" /><div className="pa-body"><p className="pa-empty">Chỉ Super Admin được phân quyền.</p></div></>;
  const run = (e) => { if (e) alert(e); re(); };

  return (
    <>
      <Head title="Phân quyền Quản trị viên" to="/admin/account" />
      <div className="pa-body">
        {admins().map((a) => (
          <div className="pa-card" key={a.id}>
            <strong>{a.name}</strong> {a.id === admin.id && <span className="pa-badge ok">Bạn</span>}
            <p>{a.email} • {DESC[a.role]}</p>
            <div className="pa-two" style={{ marginTop: 8 }}>
              <select className="pa-search" style={{ marginTop: 0 }} value={a.role} onChange={(e) => run(setAdminRole(admin, a.id, e.target.value))}>{Object.keys(ROLES).map((r) => <option key={r}>{r}</option>)}</select>
              <button className="pa-btn sm danger" onClick={() => { if (confirm("Xóa tài khoản này?")) run(removeAdmin(admin, a.id)); }}>Xóa</button>
            </div>
          </div>
        ))}
        <h3>Thêm quản trị viên</h3>
        <div className="pa-card">
          <label className="pa-field">Họ tên<input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></label>
          <label className="pa-field">Email<input value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></label>
          <label className="pa-field">Mật khẩu<input type="password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} /></label>
          <label className="pa-field">Quyền<select value={f.role} onChange={(e) => setF({ ...f, role: e.target.value })}>{Object.keys(ROLES).map((r) => <option key={r}>{r}</option>)}</select></label>
          {msg && <p className={msg.ok ? "pa-badge ok" : "pa-error"} style={{ display: "block", marginBottom: 8 }}>{msg.text}</p>}
          <button className="pa-btn" onClick={() => { const e = addAdmin(admin, f); setMsg(e ? { ok: false, text: e } : { ok: true, text: "Đã tạo tài khoản." }); if (!e) setF({ name: "", email: "", password: "", role: "Kiểm duyệt" }); re(); }}>Tạo tài khoản</button>
        </div>
      </div>
    </>
  );
}
