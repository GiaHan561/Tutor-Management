import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext.jsx";

export default function Register() {
  const { register } = useAuth();
  const nav = useNavigate();
  const [f, setF] = useState({ name: "", phone: "", password: "", confirm: "", role: "Phụ huynh" });
  const [error, setError] = useState("");
  const set = (k) => (e) => setF({ ...f, [k]: k === "phone" ? e.target.value.replace(/\D/g, "") : e.target.value });

  const submit = (e) => {
    e.preventDefault();
    if (!f.name.trim()) return setError("Vui lòng nhập họ và tên.");
    if (!/^\d{10}$/.test(f.phone)) return setError("Số điện thoại phải gồm đúng 10 chữ số.");
    if (f.password.length < 6) return setError("Mật khẩu tối thiểu 6 ký tự.");
    if (f.password !== f.confirm) return setError("Mật khẩu xác nhận chưa khớp.");
    const err = register({ name: f.name.trim(), phone: f.phone, password: f.password, role: f.role });
    if (err) return setError(err);
    alert("Đăng ký thành công! Hãy đăng nhập.");
    nav("/parent/login");
  };

  return (
    <div className="pa-screen pa-auth">
      <button className="pa-back" onClick={() => nav("/parent/login")} aria-label="Quay lại">←</button>
      <h1>Tạo tài khoản</h1>
      <p className="pa-sub">Chọn vai trò của bạn để bắt đầu tìm gia sư.</p>
      <form onSubmit={submit}>
        <div className="pa-seg">
          {["Phụ huynh", "Học sinh"].map((r) => (
            <button type="button" key={r} className={f.role === r ? "on" : ""} onClick={() => setF({ ...f, role: r })}>{r}</button>
          ))}
        </div>
        <label className="pa-field">Họ và tên<input value={f.name} onChange={set("name")} /></label>
        <label className="pa-field">Số điện thoại<input inputMode="numeric" maxLength={10} value={f.phone} onChange={set("phone")} /></label>
        <label className="pa-field">Mật khẩu<input type="password" value={f.password} onChange={set("password")} /></label>
        <label className="pa-field">Xác nhận mật khẩu<input type="password" value={f.confirm} onChange={set("confirm")} /></label>
        {error && <p className="pa-error">{error}</p>}
        <button className="pa-btn" type="submit">Đăng ký</button>
      </form>
      <p className="pa-switch">Đã có tài khoản? <Link className="pa-link" to="/parent/login">Đăng nhập</Link></p>
    </div>
  );
}