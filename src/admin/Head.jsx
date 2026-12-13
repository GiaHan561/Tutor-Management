import { useNavigate } from "react-router-dom";

export default function Head({ title, to = "/admin/system", right, children }) {
  const nav = useNavigate();
  return (
    <header className="pa-header small">
      <div className="pa-header-row">
        <button className="pa-back light" onClick={() => nav(to)} aria-label="Quay lại">←</button>
        <h2>{title}</h2>{right || <span />}
      </div>
      {children}
    </header>
  );
}
