import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext.jsx";

export default function Login() {
  const { login } = useAuth();
  const nav = useNavigate();
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");

  const submit = (e) => {
    e.preventDefault();
    if (!/^\d{10}$/.test(phone)) return setError("Số điện thoại phải gồm đúng 10 chữ số.");
    if (password.length < 6) return setError("Mật khẩu tối thiểu 6 ký tự.");
    const err = login(phone, password);
    if (err) return setError(err);
    nav("/parent", { replace: true });
  };

  return (
    <div className="pa-screen pa-auth">
      <button className="pa-back" onClick={() => nav("/")} aria-label="Quay lại">←</button>
      <h1>Đăng nhập</h1>
      <p className="pa-sub">Chào mừng phụ huynh và học sinh quay lại GiaSuConnect.</p>
      <form onSubmit={submit}>
        <label className="pa-field">Số điện thoại
          <input inputMode="numeric" maxLength={10} value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))} placeholder="0912345678" />
        </label>
        <label className="pa-field">Mật khẩu
          <div className="pa-pass">
            <input type={show ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Tối thiểu 6 ký tự" />
            <button type="button" onClick={() => setShow(!show)} aria-label="Ẩn/hiện mật khẩu">{show ? "🙈" : "👁️"}</button>
          </div>
        </label>
        <a className="pa-link pa-forgot" href="#!" onClick={(e) => { e.preventDefault(); alert("Tính năng quên mật khẩu (OTP/email) sẽ làm ở bước sau."); }}>Quên mật khẩu?</a>
        {error && <p className="pa-error">{error}</p>}
        <button className="pa-btn" type="submit">Tiếp tục</button>
      </form>
      <p className="pa-switch">Chưa có tài khoản? <Link className="pa-link" to="/parent/register">Đăng ký</Link></p>
    </div>
  );
}