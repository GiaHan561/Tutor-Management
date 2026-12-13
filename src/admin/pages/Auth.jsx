import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAdmin } from "../AdminAuth.jsx";
import { loginAdmin, logAct } from "../adminStore.js";

export default function Auth() {
  const { login } = useAdmin();
  const nav = useNavigate();
  const [f, setF] = useState({ email: "", password: "" });
  const [step, setStep] = useState(1);
  const [pending, setPending] = useState(null); // { admin, otp }
  const [code, setCode] = useState("");
  const [error, setError] = useState("");

  const next = (e) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) return setError("Email không đúng định dạng.");
    if (f.password.length < 6) return setError("Mật khẩu tối thiểu 6 ký tự.");
    const r = loginAdmin(f.email.trim(), f.password);
    if (r.error) return setError(r.error);
    setPending({ admin: r.admin, otp: String(Math.floor(100000 + Math.random() * 900000)) });
    setError(""); setStep(2);
  };
  const verify = (e) => {
    e.preventDefault();
    if (code !== pending.otp) return setError("Mã OTP không đúng.");
    login(pending.admin); logAct(pending.admin, "Đăng nhập hệ thống");
    nav("/admin", { replace: true });
  };

  return (
    <div className="pa-screen pa-auth">
      <button className="pa-back" onClick={() => (step === 2 ? setStep(1) : nav("/"))} aria-label="Quay lại">←</button>
      <h1>Đăng nhập quản trị</h1>
      <p className="pa-sub">{step === 1 ? "Chỉ dành cho tài khoản Quản trị viên được cấp quyền." : "Nhập mã OTP để xác thực hai lớp (2FA)."}</p>
      {step === 1 ? (
        <form onSubmit={next}>
          <label className="pa-field">Email<input type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} placeholder="admin@giasuconnect.vn" /></label>
          <label className="pa-field">Mật khẩu<input type="password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} /></label>
          {error && <p className="pa-error">{error}</p>}
          <button className="pa-btn" type="submit">Tiếp tục</button>
          <p className="tu-note">Tài khoản mặc định (demo): admin@giasuconnect.vn / admin123</p>
        </form>
      ) : (
        <form onSubmit={verify}>
          <div className="tu-banner">Mã OTP demo (thực tế gửi qua SMS/email): <b>{pending.otp}</b></div>
          <label className="pa-field">Mã OTP (6 số)<input inputMode="numeric" maxLength={6} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} /></label>
          {error && <p className="pa-error">{error}</p>}
          <button className="pa-btn" type="submit">Xác thực</button>
        </form>
      )}
    </div>
  );
}
