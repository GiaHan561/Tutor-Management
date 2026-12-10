import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTutor } from "../TutorAuth.jsx";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Auth({ mode }) {
  const { login, register } = useTutor();
  const nav = useNavigate();
  const reg = mode === "register";
  const [f, setF] = useState({ name: "", email: "", phone: "", password: "", confirm: "" });
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const set = (k) => (e) => setF({ ...f, [k]: k === "phone" ? e.target.value.replace(/\D/g, "") : e.target.value });

  const submit = (e) => {
    e.preventDefault();
    if (!EMAIL.test(f.email)) return setError("Email không đúng định dạng.");
    if (f.password.length < 6) return setError("Mật khẩu tối thiểu 6 ký tự.");
    if (reg) {
      if (!f.name.trim()) return setError("Vui lòng nhập họ và tên.");
      if (!/^\d{10}$/.test(f.phone)) return setError("Số điện thoại phải gồm đúng 10 chữ số.");
      if (f.password !== f.confirm) return setError("Mật khẩu xác nhận chưa khớp.");
      const err = register({ name: f.name.trim(), email: f.email.trim(), phone: f.phone, password: f.password });
      if (err) return setError(err);
      alert("Đăng ký thành công! Hãy đăng nhập.");
      return nav("/tutor/login");
    }
    const err = login(f.email.trim(), f.password);
    if (err) return setError(err);
    nav("/tutor", { replace: true });
  };

  return (
    <div className="pa-screen pa-auth">
      <button className="pa-back" onClick={() => nav(reg ? "/tutor/login" : "/")} aria-label="Quay lại">←</button>
      <h1>{reg ? "Đăng ký gia sư" : "Đăng nhập gia sư"}</h1>
      <p className="pa-sub">{reg ? "Tạo tài khoản gia sư, sau đó hoàn thiện hồ sơ để được duyệt." : "Chào mừng gia sư quay lại GiaSuConnect."}</p>
      <form onSubmit={submit}>
        {reg && <label className="pa-field">Họ và tên<input value={f.name} onChange={set("name")} /></label>}
        <label className="pa-field">Email<input type="email" value={f.email} onChange={set("email")} placeholder="ten@email.com" /></label>
        {reg && <label className="pa-field">Số điện thoại<input inputMode="numeric" maxLength={10} value={f.phone} onChange={set("phone")} /></label>}
        <label className="pa-field">Mật khẩu
          <div className="pa-pass">
            <input type={show ? "text" : "password"} value={f.password} onChange={set("password")} placeholder="Tối thiểu 6 ký tự" />
            <button type="button" onClick={() => setShow(!show)} aria-label="Ẩn/hiện mật khẩu">{show ? "🙈" : "👁️"}</button>
          </div>
        </label>
        {reg && <label className="pa-field">Xác nhận mật khẩu<input type="password" value={f.confirm} onChange={set("confirm")} /></label>}
        {error && <p className="pa-error">{error}</p>}
        <button className="pa-btn" type="submit">{reg ? "Đăng ký" : "Tiếp tục"}</button>
      </form>
      <p className="pa-switch">
        {reg ? "Đã có tài khoản? " : "Chưa có tài khoản? "}
        <Link className="pa-link" to={reg ? "/tutor/login" : "/tutor/register"}>{reg ? "Đăng nhập" : "Đăng ký"}</Link>
      </p>
    </div>
  );
}
