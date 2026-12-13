import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAdmin } from "../AdminAuth.jsx";
import { updateAdmin, getPrefs, savePrefs, logAct, can } from "../adminStore.js";

export default function Account() {
  const { admin, logout, reload } = useAdmin();
  const nav = useNavigate();
  const [panel, setPanel] = useState(null);
  const [f, setF] = useState({ name: admin.name, phone: admin.phone || "", old: "", pw: "", pw2: "" });
  const [prefs, setPrefs] = useState(() => getPrefs(admin.id));
  const [msg, setMsg] = useState(null);
  const ok = (t) => setMsg({ ok: true, text: t });
  const bad = (t) => setMsg({ ok: false, text: t });
  const toggle = (id) => { setPanel(panel === id ? null : id); setMsg(null); };

  const saveProfile = () => {
    if (!f.name.trim()) return bad("Vui lòng nhập tên hiển thị.");
    if (f.phone && !/^\d{10}$/.test(f.phone)) return bad("Số điện thoại phải gồm đúng 10 chữ số.");
    updateAdmin(admin.id, { name: f.name.trim(), phone: f.phone }); logAct(admin, "Cập nhật hồ sơ cá nhân"); reload(); ok("Đã lưu hồ sơ.");
  };
  const savePass = () => {
    if (f.old !== admin.password) return bad("Mật khẩu hiện tại không đúng.");
    if (f.pw.length < 6) return bad("Mật khẩu mới tối thiểu 6 ký tự.");
    if (f.pw !== f.pw2) return bad("Mật khẩu xác nhận chưa khớp.");
    updateAdmin(admin.id, { password: f.pw }); logAct(admin, "Đổi mật khẩu"); reload(); setF({ ...f, old: "", pw: "", pw2: "" }); ok("Đã đổi mật khẩu.");
  };
  const flip = (k) => { const n = { ...prefs, [k]: !prefs[k] }; setPrefs(n); savePrefs(admin.id, n); };

  const rows = [
    ["profile", "Hồ sơ cá nhân", "👤"], ["pass", "Đổi mật khẩu", "🔒"],
    can(admin, "super") && ["/admin/admins", "Phân quyền Quản trị viên", "🛡️"], can(admin, "super") && ["/admin/log", "Nhật ký hoạt động hệ thống", "📄"],
    ["notif", "Cài đặt thông báo", "🔔"],
  ].filter(Boolean);

  return (
    <>
      <header className="pa-header center">
        <div className="pa-avatar big">{admin.name.split(" ").pop()[0]}</div>
        <h2>Thông tin Tài khoản Quản trị viên</h2>
        <small>{admin.name} • {admin.email} • {admin.role}</small>
      </header>
      <div className="pa-body">
        {rows.map(([id, label, icon]) => (
          <div key={id}>
            <button className="pa-card pa-row" onClick={() => (id.startsWith("/") ? nav(id) : toggle(id))}><span>{icon}</span>{label}<em>›</em></button>
            {panel === id && id === "profile" && <div className="pa-card">
              <label className="pa-field">Tên hiển thị<input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></label>
              <label className="pa-field">Số điện thoại<input inputMode="numeric" maxLength={10} value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value.replace(/\D/g, "") })} /></label>
              {msg && <p className={msg.ok ? "pa-badge ok" : "pa-error"} style={{ display: "block", marginBottom: 8 }}>{msg.text}</p>}
              <button className="pa-btn" onClick={saveProfile}>Lưu</button></div>}
            {panel === id && id === "pass" && <div className="pa-card">
              <label className="pa-field">Mật khẩu hiện tại<input type="password" value={f.old} onChange={(e) => setF({ ...f, old: e.target.value })} /></label>
              <label className="pa-field">Mật khẩu mới<input type="password" value={f.pw} onChange={(e) => setF({ ...f, pw: e.target.value })} /></label>
              <label className="pa-field">Xác nhận mật khẩu<input type="password" value={f.pw2} onChange={(e) => setF({ ...f, pw2: e.target.value })} /></label>
              {msg && <p className={msg.ok ? "pa-badge ok" : "pa-error"} style={{ display: "block", marginBottom: 8 }}>{msg.text}</p>}
              <button className="pa-btn" onClick={savePass}>Đổi mật khẩu</button></div>}
            {panel === id && id === "notif" && <div className="pa-card">
              <label className="pa-check"><input type="checkbox" checked={prefs.alertPending} onChange={() => flip("alertPending")} />Nhắc việc chờ duyệt trên Trang chủ</label></div>}
          </div>
        ))}
        <button className="pa-btn danger" onClick={() => { logAct(admin, "Đăng xuất"); logout(); nav("/admin/login"); }}>🚪 Đăng xuất</button>
      </div>
    </>
  );
}
